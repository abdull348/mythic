import mongoose from 'mongoose';

const selectedOptionSchema = new mongoose.Schema({
  duration: { type: Number, required: true }, // in hours
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  startTime: { type: Date }, // starts when admin approves
  endTime: { type: Date }, // auto-calculated = startTime + duration
});

const orderedGpuSchema = new mongoose.Schema({
  gpuId: { type: mongoose.Schema.Types.ObjectId, ref: 'GPU', required: true },
  selectedOptions: [selectedOptionSchema],
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    gpus: [orderedGpuSchema],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
    orderPlacedAt: {
      type: Date,
      default: Date.now,
    },
    isFreeTier: { type: Boolean, default: false },
    approvedAt: { type: Date },
    rejectedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
