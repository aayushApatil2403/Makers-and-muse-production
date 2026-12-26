import { api, subscribeInbox } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import React, { useState } from 'react';
import {
  Search,
  Send,
  Check,
  CheckCheck,
  ArrowLeft,
  Shield,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ArtistAvatar from '../../components/common/ArtistAvatar';

export default function AdminChatPage({ perspective = 'admin' }) {
  const { conversations, setConversations } = useStore();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [older, setOlder] = useState([]);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const end = React.useRef();
  const date = (ms) =>
    ms
      ? new Date(ms).toLocaleString('en-IN', {
          dateStyle: 'short',
          timeStyle: 'short',
        })
      : '';
  React.useEffect(
    () =>
      subscribeInbox((rows) => {
        setConversations(rows);
        setError('');
      }, setError),
    [],
  );
  React.useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  const list = [
    ...conversations,
    ...older.filter((r) => !conversations.some((c) => c.id === r.id)),
  ];
  const filtered = list.filter(
    (c) =>
      (filterType === 'All' ||
        (filterType === 'Unread' && c.unreadCount) ||
        filterType === c.userType) &&
      [c.participantName, c.otherParty, c.lastMessage]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const active = list.find((c) => c.id === selectedId);
  const thread = active ? '/conversations/' + active.id + '/messages' : null;
  const handleSelect = (id) => {
    if (id !== selectedId) setHistory([]);
    setMore(false);
    setSelectedId(id);
    setDraft('');
    setMobileShowThread(true);
  };
  React.useEffect(() => {
    if (!thread || !visible) return;
    let cancelled = false;
    const lastId = active.lastId;
    api(thread + '?latest=' + (lastId || ''))
      .then((rows) => {
        if (cancelled) return;
        setHistory((prev) =>
          [...new Map([...prev, ...rows].map((m) => [m.id, m])).values()].sort(
            (a, b) => a.at - b.at,
          ),
        );
        if (!history.length) setMore(rows.length === 30);
        requestAnimationFrame(() =>
          end.current?.scrollIntoView({ block: 'nearest' }),
        );
        if (lastId && active.unreadCount && rows.some((m) => m.id === lastId))
          return api(thread + '/read', { lastId });
      })
      .catch((e) => setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [thread, active?.lastId, visible]);
  async function olderMessages() {
    try {
      const rows = await api(thread + '?before=' + history[0].id);
      setHistory((prev) =>
        prev[0]?.id === history[0].id ? [...rows].reverse().concat(prev) : prev,
      );
      setMore(rows.length === 30);
    } catch (e) {
      setError(e.message);
    }
  }
  async function handleSend(e) {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    try {
      await api(thread, { text: draft });
      setDraft('');
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">
            {perspective === 'artist'
              ? 'Chat with Customers'
              : perspective === 'customer'
                ? 'Messages'
                : 'Chat Management'}
          </h1>
        </div>
      </div>

      {perspective !== 'admin' && (
        <button
          className="mm-btn-secondary"
          onClick={async () => {
            try {
              const { id } = await api('/conversations', {});
              handleSelect(id);
            } catch (e) {
              setError(e.message);
            }
          }}
        >
          Contact support
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {/* Two-Panel Chat Interface */}
      <div className="mm-card overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[640px] max-h-[75vh]">
        {/* Left Conversation List */}
        <div
          className={`md:col-span-4 border-r border-sand/60 flex flex-col bg-[#FBF4EB] ${mobileShowThread ? 'hidden md:flex' : 'flex'}`}
        >
          <div className="p-4 space-y-3 border-b border-sand/60">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations"
                className="mm-input pl-9 py-2 text-xs rounded-full bg-[#FFFDF9]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Unread', 'Support'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                    filterType === f
                      ? 'bg-brown-dark text-ivory'
                      : 'bg-[#FFFDF9] text-brown-warm border border-sand'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-sand/40">
            {filtered.map((conv) => {
              const isSelected = active?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => handleSelect(conv.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-beige/75' : 'hover:bg-cream/80'
                  }`}
                >
                  <div className="relative shrink-0">
                    <ArtistAvatar
                      name={conv.participantName}
                      src={conv.avatar}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-brown-dark truncate">
                        {conv.participantName}
                      </p>
                      <span className="text-[10px] text-ink-muted shrink-0">
                        {date(conv.at)}
                      </span>
                    </div>
                    <p className="text-[11px] text-gold font-medium truncate">
                      {conv.otherParty}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-ink-muted truncate">
                        {conv.lastMessage}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-brown-dark text-ivory text-[10px] font-semibold flex items-center justify-center shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
            {list.length >= 30 && (
              <button
                className="mm-btn-ghost"
                onClick={async () => {
                  try {
                    const page = await api(
                      '/conversations?before=' + list.at(-1).id,
                    );
                    setOlder((prev) => [...prev, ...page]);
                    if (!page.length) setError('No older conversations.');
                  } catch (e) {
                    setError(e.message);
                  }
                }}
              >
                Older conversations
              </button>
            )}
          </div>
        </div>

        {/* Right Selected Conversation Thread */}
        <div
          className={`md:col-span-8 flex flex-col bg-[#FFFDF9] ${!mobileShowThread ? 'hidden md:flex' : 'flex'}`}
        >
          {active ? (
            <>
              {/* Header */}
              <div className="px-5 py-3.5 border-b border-sand/60 flex items-center justify-between gap-3 bg-[#FFFBF5]">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    aria-label="Back to conversations"
                    onClick={() => {
                      setMobileShowThread(false);
                      setSelectedId(null);
                    }}
                    className="md:hidden p-1 text-brown-dark"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <ArtistAvatar
                    name={active.participantName}
                    src={active.avatar}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-serif text-xl font-semibold text-brown-dark truncate">
                        {active.participantName}
                      </h2>
                      <span
                        className={
                          active.userType === 'Artist'
                            ? 'mm-badge-gold text-[10px]'
                            : 'mm-badge-cream text-[10px]'
                        }
                      >
                        {active.userType}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      {active.otherParty}
                    </p>
                  </div>
                </div>
                {perspective === 'admin' && (
                  <span className="hidden sm:inline-flex items-center gap-1 mm-badge-sage text-[10px]">
                    <Shield className="w-3 h-3" /> Moderation Mode
                  </span>
                )}
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gradient-to-b from-ivory/40 to-[#FFFDF9]">
                {more && history.length > 0 && (
                  <button onClick={olderMessages}>Load earlier messages</button>
                )}
                {history.map((msg) => {
                  const isMine = msg.sender === user.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-ink-muted mb-1 px-1">
                        {msg.senderName || msg.sender}
                      </span>
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                          isMine
                            ? 'bg-brown-dark text-ivory rounded-br-sm'
                            : 'bg-cream text-brown-dark border border-sand/60 rounded-bl-sm'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <div
                          className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${isMine ? 'text-ivory/75' : 'text-ink-muted'}`}
                        >
                          <span>{date(msg.at)}</span>
                          {isMine &&
                            (msg.id === active.read ? (
                              <CheckCheck className="w-3 h-3" />
                            ) : (
                              <Check className="w-3 h-3" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={end} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="p-3.5 border-t border-sand/60 bg-[#FFFBF5] flex items-center gap-2"
              >
                <input
                  disabled={busy}
                  maxLength={2000}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    perspective === 'admin'
                      ? 'Send an administrative note...'
                      : 'Write a message…'
                  }
                  className="mm-input rounded-full py-2.5 text-sm flex-1"
                />
                <button
                  disabled={busy || !draft.trim()}
                  type="submit"
                  className="mm-btn-primary px-5 py-2.5 shrink-0"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-ink-muted">
              Select a conversation to view messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
