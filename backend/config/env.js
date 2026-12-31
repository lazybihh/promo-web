const {
  MONGODB_URI,
  SESSION_SECRET,
  PORT = 4000,
  NODE_ENV = 'development',
  DATA_DIR,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  TRUST_PROXY,
  FRONTEND_URL = 'http://localhost:5173',
  CLIENT_ORIGINS,
  COOKIE_SAMESITE,
  CHROMIUM_PATH
} = process.env

if (!MONGODB_URI || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('Set MONGODB_URI and a SESSION_SECRET of 32+ characters in backend/.env')
}

const front = FRONTEND_URL.replace(/\/+$/, '')
const origins = (CLIENT_ORIGINS || front).split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean)

export const env = {
  MONGODB_URI,
  SESSION_SECRET,
  PORT: Number(PORT) || 4000,
  NODE_ENV,
  DATA_DIR,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  TRUST_PROXY,
  FRONTEND_URL: front,
  CLIENT_ORIGINS: origins,
  COOKIE_SAMESITE,
  CHROMIUM_PATH
}
