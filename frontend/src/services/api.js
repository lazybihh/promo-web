// Generic transport shared by the service modules. No endpoint knowledge lives here.
// API base comes from frontend/.env (VITE_API_URL). Trailing slashes are ignored.
const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export const apiUrl = path => API + '/api/' + path

export const httpError = (message, status) => Object.assign(new Error(message), { status })

// Credentialed JSON request. A body makes it a POST with the x-arc header.
export async function request(path, body) {
  const res = await fetch(apiUrl(path), body === undefined
    ? { credentials: 'include' }
    : {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'x-arc': '1' },
        body: JSON.stringify(body)
      })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw httpError(data.error || 'The server did not respond.', res.status)
  return data
}

// Saved uploads (/media/...) come from the API host. Local previews stay on the frontend host.
export function mediaUrl(url) {
  if (!url) return url
  if (/^(blob:|data:|https?:)/.test(url)) return url
  if (url.startsWith('/media/')) return API + url
  if (url.startsWith('previews/')) return '/' + url
  return url
}
