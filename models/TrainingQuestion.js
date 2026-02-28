import mongoose, { Schema } from 'mongoose';

const QuestionSchema = new Schema({
  text: { type: String, required: true },
  imageUrl: { type: String }, // ✅ Optional image URL
  videoUrl: { type: String }, // ✅ Optional video URL
  category: {
    type: String,
    enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master'],
    required: true,
  },
  addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.models.TrainingQuestion ||
  mongoose.model('TrainingQuestion', QuestionSchema);
