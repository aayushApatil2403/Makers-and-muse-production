import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { resolve } from 'node:path';

const derive = promisify(scrypt);
const digest = token => createHash('sha256').update(token).digest('hex');
const fields = 'id,name,email,phone,role,city,marketingConsent,createdAt';
function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
function clean(value, max = 100) {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    fail(400, 'Check the required fields.');
  return value.trim();
}

async function body(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    fail(415, 'JSON required.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    if ((size += chunk.length) > 8192) fail(413, 'Request too large.');
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString());
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch {}
  fail(400, 'Invalid JSON.');
}

export function createApi(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users(
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL, role TEXT CHECK(role IN ('customer','artist','admin')),
      city TEXT DEFAULT 'India', marketingConsent INTEGER, createdAt TEXT,
      salt TEXT NOT NULL, hash BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions(
      key TEXT PRIMARY KEY, uid TEXT REFERENCES users(id), expires INTEGER NOT NULL
    );
  `);
  const server = createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    const token = req.headers.cookie?.match(/(?:^|;\s*)mm_sid=([a-f0-9]{64})(?:;|$)/)?.[1];
    const key = digest(token || '');
    const revoke = () => db.prepare('DELETE FROM sessions WHERE key=? OR expires<=?').run(key, Date.now());
    function cookie(value, seconds) {
      res.setHeader('Set-Cookie', 'mm_sid=' + value + '; Path=/api; HttpOnly; SameSite=Strict' +
        (seconds == null ? '' : '; Max-Age=' + seconds));
    }
    function reply(id, status = 200) {
      const user = id ? db.prepare('SELECT ' + fields + ' FROM users WHERE id=?').get(id) : null;
      if (user) {
        user.marketingConsent = Boolean(user.marketingConsent);
        user.initials = user.name.split(/\s+/).map(part => part[0]).join('').slice(0,2).toUpperCase();
      }
      res.writeHead(status).end(JSON.stringify({ ok: true, user }));
    }
    try {
      const route = req.method + ' ' + req.url;
      if (route === 'GET /api/auth/session' || route === 'PATCH /api/auth/profile') {
        const id = db.prepare('SELECT uid FROM sessions WHERE key=? AND expires>?').get(key, Date.now())?.uid;
        if (req.method === 'PATCH') {
          if (!id) fail(401, 'Sign in first.');
          const data = await body(req);
          db.prepare('UPDATE users SET name=?, city=? WHERE id=?').run(clean(data.name), clean(data.city), id);
        }
        return reply(id);
      }
      if (route === 'POST /api/auth/logout') {
        await body(req);
        revoke();
        cookie('', 0);
        return reply(null);
      }
      const signup = route === 'POST /api/auth/signup';
      if (!signup && route !== 'POST /api/auth/login') fail(404, 'Unknown endpoint.');
      const data = await body(req);
      const { password, role } = data;
      if (typeof password !== 'string' || password.length < 8 || password.length > 256)
        fail(400, 'Use a password of 8 to 256 characters.');
      let id;
      if (signup) {
        const name = clean(data.fullName);
        const email = clean(data.email, 254).toLowerCase();
        const phone = clean(data.phone);
        if (!['customer','artist'].includes(role)) fail(403, 'Invalid signup role.');
        if (data.acceptedTerms !== true || !/^\d{10}$/.test(phone) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
          fail(400, 'Check your email, 10-digit mobile number and terms acceptance.');
        id = randomUUID();
        const salt = randomBytes(16).toString('hex');
        const hash = await derive(password, salt, 64);
        const result = db.prepare(`INSERT INTO users
          (id,name,email,phone,role,marketingConsent,createdAt,salt,hash)
          VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`)
          .run(id,name,email,phone,role,Number(data.marketingConsent === true),new Date().toISOString(),salt,hash);
        if (!result.changes) fail(409, 'Email or mobile number already registered.');
      } else {
        const identifier = clean(data.identifier, 254).toLowerCase();
        const account = db.prepare('SELECT id,role,salt,hash FROM users WHERE email=? OR phone=?').get(identifier,identifier);
        const hash = await derive(password, account?.salt ?? 'unknown', 64);
        if (!account || !timingSafeEqual(hash, account.hash) || account.role !== role)
          fail(401, 'Check your credentials and selected role.');
        id = account.id;
      }
      revoke();
      const sid = randomBytes(32).toString('hex');
      const remember = data.remember === true;
      const ttl = remember ? 2592000 : 86400;
      db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(sid), id, Date.now() + ttl * 1000);
      cookie(sid, remember ? ttl : null);
      reply(id, signup ? 201 : 200);
    } catch (err) {
      res.writeHead(err.status || 500).end(JSON.stringify({ ok: false, error: err.status ? err.message : 'Server error.' }));
    }
  });
  return server.on('close', () => db.close());
}

if (import.meta.main) {
  process.umask(0o077);
  createApi(resolve('../.makers-muse.sqlite')).listen(3001, '127.0.0.1', () => console.log('API listening on 127.0.0.1:3001'));
}
