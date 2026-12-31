import mongoose from 'mongoose'

export const Website = mongoose.model('Website', new mongoose.Schema({
  slug: { type: String, unique: true },
  order: Number,
  visible: Boolean,
  draft: Object,
  published: Object,
  thumbRev: Number,
  thumbFailed: Boolean,
  revision: { type: Number, default: 0 },
  savedAt: Date,
  publishedAt: Date
}, { minimize: false }))
