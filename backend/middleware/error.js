export function errorHandler(err, req, res, next) {
  const status = err.name === 'MulterError' ? 400 : err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : err.message })
}
