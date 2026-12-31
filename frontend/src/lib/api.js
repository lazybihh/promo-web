// API base comes from frontend/.env (VITE_API_URL). Trailing slashes are ignored.
const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
export const apiBase = API

export function apiUrl(path) {
  return API + '/api/' + path
}

export async function api(path, body) {
  const res = await fetch(apiUrl(path), body === undefined
    ? { credentials: 'include' }
    : {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'x-arc': '1' },
        body: JSON.stringify(body)
      })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'The server did not respond.'), { status: res.status })
  return data
}

// XMLHttpRequest, because fetch cannot report upload progress.
export const upload = (file, progress) => new Promise((done, fail) => {
  const x = new XMLHttpRequest(), body = new FormData()
  body.append('file', file)
  x.open('POST', API + '/api/admin/uploads')
  x.withCredentials = true
  x.setRequestHeader('x-arc', '1')
  x.upload.onprogress = e => e.lengthComputable && progress(Math.round(e.loaded / e.total * 100))
  x.onload = () => {
    let d = {}
    try { d = JSON.parse(x.responseText) } catch {}
    x.status === 200 ? done(d.url) : fail(Object.assign(new Error(d.error || 'Upload failed.'), { status: x.status }))
  }
  x.onerror = () => fail(new Error('Upload failed. Check your connection.'))
  x.send(body)
})

// Saved uploads (/media/...) come from the API host. Local previews stay on the frontend host.
export function mediaUrl(url) {
  if (!url) return url
  if (/^(blob:|data:|https?:)/.test(url)) return url
  if (url.startsWith('/media/')) return API + url
  if (url.startsWith('previews/')) return '/' + url
  return url
}

export function thumbUrl(slug, rev) {
  return API + '/api/admin/thumbs/' + slug + '?v=' + rev
}
