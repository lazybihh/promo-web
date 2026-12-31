export function registerAuthRoutes(app, auth) {
  app.post('/api/login', auth.login)
}
