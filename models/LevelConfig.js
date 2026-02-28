// models/LevelConfig.js
import mongoose, { Schema } from 'mongoose';

const LevelConfigSchema = new Schema({
  level: {
    type: String,
    enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master' ],
    required: true,
    unique: true
  },
  dailyLimit: { type: Number, default: 5 },
  reward: { type: Number, required: true },
  nextLevel: {
    type: String,
    enum: ['intern', 'junior', 'advanced', 'senior', 'expert', null],
    default: null
  },
  requiredTrainings: { type: Number, default: 5 }
});

export default mongoose.models.LevelConfig || mongoose.model('LevelConfig', LevelConfigSchema);
