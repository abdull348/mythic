import mongoose from 'mongoose';

const TimeExtensionSchema = new mongoose.Schema({
  type: { type: String, enum: ['increase', 'decrease'], required: true },
  hours: { type: Number, min: 0, required: true },
  minutes: { type: Number, min: 0, max: 59, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  requestedAt: { type: Date, default: Date.now },
  respondedAt: { type: Date },
  adminNotes: { type: String },
  amountUSD: { type: Number, min: 0 }, // ✅ new field
}, { _id: false });


const JoinProjectSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'completed', 'rejected'],
    default: 'pending'
  }, 
  approvedAt: { type: Date },
  completedAt: { type: Date },
  reward: { type: Number, min: 0 },
  notes: { type: String }, // Optional notes field (for rejection reasons or progress updates)
  timeExtensions: [TimeExtensionSchema], // Array of time extension/reduction requests
}, { timestamps: true });

// ProjectJoinSchema.index({ projectId: 1, userId: 1, requestedAt: 1 });

export default mongoose.models.JoinProject || mongoose.model('JoinProject', JoinProjectSchema);
