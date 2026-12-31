import { createHmac, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Admin } from '../models/index.js'

// Session cookie, CSRF checks, login, logout and password change.
export function createAuth({ SESSION_SECRET, NODE_ENV, CLIENT_ORIGINS = [], COOKIE_SAMESITE }) {
  const sign = s => createHmac('sha256', SESSION_SECRET).update(s).digest('base64url')
  const cookie = {
    httpOnly: true,
    sameSite: COOKIE_SAMESITE || 'lax',
    secure: NODE_ENV === 'production',
    path: '/'
  }
  const allowedOrigins = new Set(CLIENT_ORIGINS)

  async function session(req) {
    const raw = /(?:^|; )arc=([^;]+)/.exec(req.headers.cookie || '')?.[1]
    const [id, version, expires, mac] = (raw || '').split('.')
    const good = mac && sign([id, version, expires].join('.'))
    if (!good || mac.length !== good.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(good)) || Date.now() > +expires) return null
    return Admin.findOne({ _id: id, sessionVersion: +version })
  }

  // Changes need our own header, which other sites cannot send without permission, and a matching allowed origin.
  function csrf(req, res, next) {
    res.set('Cache-Control', 'no-store')
    if (req.method === 'GET') return next()
    const origin = req.headers.origin
    let matching = true
    try {
      if (origin) matching = allowedOrigins.size ? allowedOrigins.has(origin) : new URL(origin).host === req.headers.host
    } catch { matching = false }
    if (req.headers['x-arc'] !== '1' || !matching) return res.status(403).json({ error: 'Request blocked' })
    next()
  }

  const tries = new Map()
  async function login(req, res) {
    const t = tries.get(req.ip)
    const recent = t && Date.now() < t.until ? t : { n: 0, until: Date.now() + 15 * 60e3 }
    if (recent.n >= 8) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
    const { email, password } = req.body || {}
    const admin = typeof email === 'string' && await Admin.findOne({ email: email.toLowerCase() })
    if (!admin || typeof password !== 'string' || Buffer.byteLength(password) > 72 || !await bcrypt.compare(password, admin.hash)) {
      recent.n++
      tries.set(req.ip, recent)
      return res.status(401).json({ error: 'Email or password is incorrect.' })
    }
    tries.delete(req.ip)
    const body = [admin.id, admin.sessionVersion, Date.now() + 12 * 3600e3].join('.')
    res.cookie('arc', body + '.' + sign(body), { ...cookie, maxAge: 12 * 3600e3 }).json({ ok: true })
  }

  async function logout(req, res) {
    await Admin.updateOne({ _id: req.admin._id }, { $inc: { sessionVersion: 1 } })
    res.clearCookie('arc', cookie).json({ ok: true })
  }

  async function changePassword(req, res) {
    const { current, password } = req.body || {}
    if (typeof current !== 'string' || typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ error: 'Choose a new password of at least 10 characters and no more than 72 UTF-8 bytes.' })
    }
    if (!await bcrypt.compare(current, req.admin.hash)) return res.status(400).json({ error: 'Current password is incorrect.' })
    const version = req.admin.sessionVersion + 1
    const result = await Admin.updateOne(
      { _id: req.admin._id, sessionVersion: req.admin.sessionVersion },
      { $set: { hash: await bcrypt.hash(password, 12) }, $inc: { sessionVersion: 1 } }
    )
    if (!result.modifiedCount) return res.status(409).json({ error: 'Session changed. Sign in again.' })
    const body = [req.admin.id, version, Date.now() + 12 * 3600e3].join('.')
    res.cookie('arc', body + '.' + sign(body), { ...cookie, maxAge: 12 * 3600e3 }).json({ ok: true })
  }

  return { session, csrf, login, logout, changePassword }
}
