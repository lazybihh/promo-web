import { apiUrl, request } from './api'

const action = (slug, name, payload) => request('admin/websites/' + slug + '/' + name, payload)

export const getPublicSite = () => request('public/site')
export const listWebsites = () => request('admin/websites')
export const createWebsite = fields => request('admin/websites', fields)
export const reorderWebsites = slugs => request('admin/order', { slugs })

// Payloads are { revision, config }.
export const duplicateWebsite = (slug, payload) => action(slug, 'duplicate', payload)
export const deleteWebsite = (slug, payload) => action(slug, 'delete', payload)
export const saveWebsiteDraft = (slug, payload) => action(slug, 'draft', payload)
export const publishWebsite = (slug, payload) => action(slug, 'publish', payload)
export const unpublishWebsite = (slug, payload) => action(slug, 'unpublish', payload)

export const thumbUrl = (slug, rev) => apiUrl('admin/thumbs/' + slug + '?v=' + rev)
