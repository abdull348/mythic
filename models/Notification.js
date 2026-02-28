import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    receiverType: {
      type: String,
      enum: ['user', 'admin', 'merchant', 'all'],
      default: 'user',
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },

    title: {
      type: String,
      default: '',
    },
    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: [
        'info',
        'warning',
        'success',
        'error',
        'withdrawal',
        'deposit',
        'project-join',
        'gpu-join',
        'gpu-order',
        'system',
      ],
      default: 'info',
    },

    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal',
    },

    isSeen: {
      type: Boolean,
      default: false,
    },
    seenAt: {
      type: Date,
      default: null,
    },

    context: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Notification ||
  mongoose.model('Notification', notificationSchema);
