import mongoose from 'mongoose';

const pricingSchema = new mongoose.Schema({
  duration: { type: Number, required: true }, // in hours or days
  price: { type: Number, required: true },
});

const gpuSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    tier: { type: String },
    computePower: { type: String, required: true },
    imageUrl: { type: String },
    description: { type: String }, // Full description (can include all tech specs)
    features: [{ type: String }], // Bullet points (user can dynamically add via UI)
    pricingOptions: [pricingSchema],
  },
  { timestamps: true }
);

export default mongoose.models.GPU || mongoose.model('GPU', gpuSchema);
