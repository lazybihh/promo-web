// Allow the configured frontend origins to call this API with cookies.
export function cors(origins) {
  const allowed = new Set(origins)
  return (req, res, next) => {
    const origin = req.headers.origin
    if (origin && allowed.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin)
      res.set('Vary', 'Origin')
      res.set('Access-Control-Allow-Credentials', 'true')
    }
    if (req.method === 'OPTIONS') {
      if (origin && allowed.has(origin)) {
        res.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
        res.set('Access-Control-Allow-Headers', 'Content-Type, x-arc, x-arc-renderer')
        res.status(204).end()
        return
      }
      res.status(403).end()
      return
    }
    next()
  }
}
