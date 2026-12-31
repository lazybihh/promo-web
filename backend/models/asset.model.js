import mongoose from 'mongoose'

export const Asset = mongoose.model('Asset', new mongoose.Schema({
  _id: String,
  width: Number,
  height: Number,
  bytes: Number,
  lastSeen: Date
}, { minimize: false }))
