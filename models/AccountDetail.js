import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

const BankTransferSchema = new Schema(
  {
    bankType: { type: String, enum: ['local', 'revolut'], required: true },
    accountHolderName: { type: String, required: true },
    IBAN: { type: String, required: true },
    bankName: { type: String }, // Only for local banking
    bankAddress: { type: String }, // Only for local banking
    swiftBicCode: { type: String }, // Only for local banking
  },
  { _id: false }
);

const MethodDetailSchema = new Schema(
  {
    methodType: { type: String, enum: ['cryptocurrency', 'bankTransfer'], required: true },
    walletAddress: { type: String },
    bankTransferDetails: { type: BankTransferSchema },
    status: {
      type: String,
      enum: ['pending', 'approved', 'declined'],
      default: 'pending',
    },
  },
  { _id: true }
);

const AccountDetailSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    methods: { type: [MethodDetailSchema], default: [] },
  },
  { timestamps: true }
);

// Proper export for Next.js (avoid model overwrite error during hot reload)
const AccountDetail = models.AccountDetail || model('AccountDetail', AccountDetailSchema);

export default AccountDetail;
