import mongoose from 'mongoose'

export const Admin = mongoose.model('Administrator', new mongoose.Schema({
  email: { type: String, unique: true },
  hash: String,
  sessionVersion: { type: Number, default: 0 }
}))
