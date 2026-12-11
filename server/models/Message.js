import mongoose from 'mongoose'
import { ROOM_IDS } from '../data/rooms.js'

// Slide 14 schema: structured room, sender and role fields with timestamps.
const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ['member', 'moderator'], default: 'member' },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
  },
  { timestamps: true },
)

messageSchema.index({ roomId: 1, createdAt: -1 })

export const Message = mongoose.model('Message', messageSchema)
