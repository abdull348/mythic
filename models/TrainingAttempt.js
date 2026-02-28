import mongoose, { Schema } from 'mongoose';

const AttemptSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment' },
  answers: [
    {
      questionId: { type: Schema.Types.ObjectId, ref: 'TrainingQuestion' },
      answer: String,
      marked: { type: Boolean, default: false },
      marks: { type: Number, default: 0 },
    },
  ],
  submittedAt: { type: Date, default: Date.now },
  reward: { type: Number, default: 0 },

  // ✅ New field for reward type
  rewardType: {
    type: String,
    enum: ['coin', 'usdt'],
    default: 'usdt', // or 'usdt' depending on your business logic
  },

  rewardStatus: {
    type: String,
    enum: ['pending', 'approved', 'declined'],
    default: 'pending',
  },

  totalMarks: { type: Number, default: 0 },
});

export default mongoose.models.Attempt ||
  mongoose.model('Attempt', AttemptSchema);
