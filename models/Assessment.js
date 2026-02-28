import mongoose, { Schema } from 'mongoose';

const AssessmentSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master'], required: true },
  questionIds: [{ type: Schema.Types.ObjectId, ref: 'TrainingQuestion' }],
  reward: { type: Number, default: 0 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.Assessment || mongoose.model('Assessment', AssessmentSchema);