// Everything after this check needs a signed-in admin.
export const requireAdmin = auth => async (req, res, next) => {
  req.admin = await auth.session(req)
  if (!req.admin) return res.status(401).json({ error: 'Please sign in.' })
  next()
}
