import mongoose from 'mongoose'

export const WelcomePage = mongoose.model('WelcomePage', new mongoose.Schema({
  _id: String,
  draft: Object,
  published: Object,
  revision: { type: Number, default: 0 },
  savedAt: Date,
  publishedAt: Date
}, { minimize: false }))
