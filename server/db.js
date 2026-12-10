import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.')
  }

  // Mongoose 8: promise API only, no legacy connection options.
  await mongoose.connect(uri)
  return mongoose.connection
}

export async function disconnectDatabase() {
  await mongoose.disconnect()
}
