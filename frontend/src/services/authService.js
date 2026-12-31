import { request } from './api'

export const login = credentials => request('login', credentials)
export const logout = () => request('logout', {})
export const changePassword = (current, password) => request('admin/password', { current, password })
