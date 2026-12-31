import mongoose from 'mongoose'

export const SiteSettings = mongoose.model('SiteSettings', new mongoose.Schema({
  _id: String,
  config: Object,
  revision: { type: Number, default: 0 }
}, { minimize: false }))
