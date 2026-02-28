import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    withdrawPassword: { type: String, required: true, minlength: 6 },
    gender: { type: String, enum: ['male', 'female'], required: true },
    invitationCode: { type: String, default: '' },
    referralCode: { type: String },
    otp: { type: String },
    trcAddress: { type: String },
    ercAddress: { type: String },
    level: { 
      type: String, 
      enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master'], 
      default: 'intern' 
    },
    otpExpiry: { type: Date },
    otpVerified: { type: Boolean, default: false },
    role: { 
      type: String, 
      enum: ['super-admin', 'admin', 'merchant', 'user'], 
      default: 'user' 
    },
    trainingDone: {
      type: [String],
      enum: ['intern', 'junior', 'advanced', 'senior', 'expert', 'master'],
      default: []
    },

    // Reference to AccountDetail
    accountDetailId: { type: mongoose.Schema.Types.ObjectId, ref: 'AccountDetail' },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);
