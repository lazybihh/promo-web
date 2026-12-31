export function registerAccountRoutes(app, auth) {
  app.post('/api/logout', auth.logout)
  app.post('/api/admin/password', auth.changePassword)
}
