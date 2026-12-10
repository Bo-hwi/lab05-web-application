import mongoose from 'mongoose'

// One signature per voter per reel. The compound unique index turns a repeat
// endorsement into duplicate-key error E11000 (slide 30).
const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true,
    },
    voterHash: {
      type: String,
      required: true,
      match: /^[a-f0-9]{64}$/,
    },
  },
  { timestamps: true },
)

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true })

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema)
