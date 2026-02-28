import mongoose from 'mongoose';

const RepresentativeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  percentage: { type: Number, required: true },
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Reference to User

  projectName: { type: String, required: true },
  projectLevel: { type: String, required: true },
  companyName: { type: String, required: true },
  computingPower: { type: Number, required: true },
  duration: { type: String, required: true }, // Example: '6 months'
  budget: { type: Number, required: true },
  profitPercentage: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  imageUrl: { type: String },

  demandRepresentative: RepresentativeSchema,
  executiveRepresentative: RepresentativeSchema,
  gpuProvider: RepresentativeSchema,
  platform: RepresentativeSchema,

  description: { type: String },
  whatsappLink: { type: String },
  telegramLink: { type: String }
}, { timestamps: true });

export default mongoose.models.Project || mongoose.model('Project', ProjectSchema);
