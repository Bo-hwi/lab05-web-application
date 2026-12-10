import mongoose from 'mongoose'

export const PLAYERS = ['Himass', 'TanVuu']
export const STAGES = ['qualifier', 'group', 'final']

// Slide 25 schema, extended with the fields Homework 1 needs (decision C11).
const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    player: { type: String, required: true, enum: PLAYERS },
    stage: { type: String, required: true, enum: STAGES },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true, default: 0 },
    capturedAt: { type: Date, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
)

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 })

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema)
