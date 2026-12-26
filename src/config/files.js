import { api, auth } from './firebase';
export async function upload(file, purpose) {
  if (
    !file ||
    !['image/png', 'image/webp', 'image/jpeg'].includes(file.type) ||
    file.size > 5000000
  )
    throw Error('Choose a JPEG, PNG or WebP up to 5 MB.');
  const { url, id } = await api('/uploads', {
    purpose,
    size: file.size,
    type: file.type,
  });
  const headers = { 'Content-Type': file.type, 'If-None-Match': '*' };
  if (!url) {
    if (!import.meta.env.DEV && import.meta.env.VITE_LOCAL_ONLY !== 'true')
      throw Error('Upload unavailable.');
    headers.Authorization = 'Bearer ' + (await auth.currentUser.getIdToken());
  }
  const response = await fetch(url || '/api/v1/uploads/' + id + '/local', {
    method: 'PUT',
    headers,
    body: file,
  });
  if (!response.ok) throw Error('Upload failed. Please try again.');
  await api('/uploads/' + id + '/finish', {});
  return id;
}
