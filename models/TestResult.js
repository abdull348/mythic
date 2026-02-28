// models/TestResult.js
import mongoose from 'mongoose';

const questionResultSchema = new mongoose.Schema({
  questionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'TrainingQuestion', 
    required: true 
  },
  answer: { 
    type: String, 
    required: true 
  },
  marks: { 
    type: Number, 
    default: null  // Admin will assign later
  }
});

const testResultSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  category: {
    type: String,
    enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master'],
    required: true,
  },
  questions: [questionResultSchema], // Array of objects for each question
}, { timestamps: true });

export default mongoose.models.TestResult || mongoose.model('TestResult', testResultSchema);
