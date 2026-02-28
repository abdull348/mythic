import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

// Transaction Types
const transactionTypes = ['deposit', 'withdrawal', 'reward', 'account_setup_reward', 'purchase'];

// Networks for deposit
const networkTypes = ['TRC20', 'ERC20'];

// Withdrawal Method Types
const withdrawalMethodTypes = ['cryptocurrency', 'bankTransfer'];

const TransactionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    transactionType: { type: String, enum: transactionTypes, required: true },

    forwardAddress: { type: String }, // Optional forward address (for deposits)

    // Deposit Details
    deposit: {
      network: { type: String, enum: networkTypes },
      depositAddress: { type: String },
      amount: { type: Number, min: 0 },
    },

    // Withdrawal Details
    withdrawal: {
      methodType: { type: String, enum: withdrawalMethodTypes }, // Just methodType
      amount: { type: Number, min: 0 },
      accountDocumentId: { type: Schema.Types.ObjectId }, // e.g., "681d52ada18688dfeeba1308"
      methodTypeId: { type: Schema.Types.ObjectId }, 
    },

    // ✅ New: Reward Details (optional)
    reward: {
      type: Number,
      min: 0,
    },
    purchase: {
      type: Number,
      min: 0,
    },

    status: {
      type: String,
      enum: ['pending', 'completed', 'declined', 'cancelled'],
      default: 'pending',
    },

    txHash: { type: String }, // optional blockchain transaction hash

    receiptImageUrl: { type: String },
  },
  { timestamps: true }
);

const Transaction = models.Transaction || model('Transaction', TransactionSchema);

export default Transaction;
