import mongoose from 'mongoose';

const TradingModelSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    tradingName: { type: String, required: true },
    EPR: { type: Number, required: true },
    time: { type: String, required: true },
    leverage: { type: Number, required: true },
    amount: { type: Number, required: true },
    position: { type: Number, required: true },
    portfolioInstrument: { type: String, required: true },
    market: { type: String, required: true },
    realTimeProfit: { type: Number },
    averagePriceChange: { type: Number },
    targetPriceChange: { type: Number },
    marginCall: { type: Number },
    requiredMargin: { type: Number },
    availableMargin: { type: Number },
    marginDeficit: { type: Number },

    // 🔹 Levels that can view this model (e.g., ["junior", "advanced", "senior"])
    visibleToLevels: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.TradingModel ||
  mongoose.model('TradingModel', TradingModelSchema);
