import mongoose, { Schema } from 'mongoose';

const TrainingLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
  reward: { type: Number, default: 0 },
  rewardStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  level: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

export default mongoose.models.TrainingLog || mongoose.model('TrainingLog', TrainingLogSchema);
