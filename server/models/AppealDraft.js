import mongoose from 'mongoose'

// A staged draft only: nothing is published or sent. Created by the
// consent-gated draftCommunityAppeal tool or by a human through the API.
const appealDraftSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    summary: { type: String, required: true, trim: true, minlength: 20, maxlength: 1000 },
    verifiedData: {
      fps: Number,
      verticalRecoilDeg: Number,
      syncOffsetMs: Number,
      hoursBeforeBanAnnouncement: Number,
    },
    status: { type: String, enum: ['staged'], default: 'staged' },
  },
  { timestamps: true },
)

export const AppealDraft = mongoose.model('AppealDraft', appealDraftSchema)
