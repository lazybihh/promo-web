import { request } from './api'

export const getPublicBranding = () => request('public/branding')
export const getSettings = () => request('admin/settings')
export const saveSettings = (revision, config) => request('admin/settings', { revision, config })
export const getWelcome = () => request('admin/welcome')

// Payloads are { revision, config }.
export const saveWelcomeDraft = payload => request('admin/welcome/draft', payload)
export const publishWelcome = payload => request('admin/welcome/publish', payload)
