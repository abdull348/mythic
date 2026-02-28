import mongoose from 'mongoose';

const roundHistorySchema = new mongoose.Schema(
  {
    roundNumber: { type: Number, required: true },
    type: {
      type: String,
      enum: ['loss', 'profit'],
      default: 'profit',
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'completed'],
      default: 'pending',
    },
    resultAmount: { type: Number, default: 0 },
    completedAt: Date,
  },
  { _id: false }
);

const JoinTradingModelSchema = new mongoose.Schema(
  {
    tradingModelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TradingModel',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'approved',
        'declined',
        'completed',
        'margin_call_required',
        'margin_call_pending',
        'margin_call_approved',
      ],
      default: 'pending',
    },
    approvedAt: Date,
    declinedAt: Date,
    completedAt: Date,
    modelCode: { type: String, default: 'GENERIC' },
    currentRound: { type: Number, default: 1 },
    totalRounds: { type: Number, default: 1 },
    roundPlan: {
      type: [String],
      default: ['profit'],
    },
    roundHistory: {
      type: [roundHistorySchema],
      default: [],
    },
    marginCallStatus: {
      type: String,
      enum: ['none', 'required', 'pending', 'approved', 'declined'],
      default: 'none',
    },
    requiredMargin: { type: Number, default: 0 },
    availableMargin: { type: Number, default: 0 },
    marginDeficit: { type: Number, default: 0 },
    marginCallRound: { type: Number, default: null },
    marginRequestedAt: Date,
    marginApprovedAt: Date,
    roundStartedAt: { type: Date, default: null },
    lastRoundCompletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// ✅ Delete cached model to allow schema updates (safe in Next.js)
// This ensures schema changes are reflected, especially enum updates
if (mongoose.models.JoinTradingModel) {
  delete mongoose.models.JoinTradingModel;
}

export default mongoose.model('JoinTradingModel', JoinTradingModelSchema);
