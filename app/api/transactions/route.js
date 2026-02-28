import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';
import TrainingAttempt from '@/models/TrainingAttempt';

export async function GET(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    let transactions = [];
    let totalAssessmentReward = 0;

    if (user.role === 'super-admin') {
      transactions = await Transaction.find()
        .populate('user', 'name email role referralCode')
        .sort({ createdAt: -1 });
    } else if (user.role === 'admin') {
      const merchants = await User.find({
        referralCode: user.invitationCode,
        role: 'merchant',
      }).select('invitationCode');

      const merchantInvitationCodes = merchants.map((m) => m.invitationCode);

      const users = await User.find({
        referralCode: { $in: merchantInvitationCodes },
        role: 'user',
      }).select('_id');

      const userIds = users.map((u) => u._id);

      transactions = await Transaction.find({ user: { $in: userIds } })
        .populate('user', 'name email role referralCode')
        .sort({ createdAt: -1 });
    } else if (user.role === 'merchant') {
      const users = await User.find({
        referralCode: user.invitationCode,
        role: 'user',
      }).select('_id');

      const userIds = users.map((u) => u._id);

      transactions = await Transaction.find({ user: { $in: userIds } })
        .populate('user', 'name email role referralCode')
        .sort({ createdAt: -1 });
    } else if (user.role === 'user') {
      transactions = await Transaction.find({ user: user._id })
        .populate('user', 'name email role referralCode')
        .sort({ createdAt: -1 });

      const approvedAttempts = await TrainingAttempt.find({
        userId: user._id,
        rewardStatus: 'approved',
        $or: [
          { rewardType: { $exists: false } },
          { rewardType: { $ne: 'coin' } },
        ],
      });

      totalAssessmentReward = approvedAttempts.reduce(
        (sum, attempt) => sum + (attempt.reward || 0),
        0
      );
    } else {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    transactions = await Promise.all(
      transactions.map(async (txn) => {
        const referralCode = txn.user?.referralCode;
        let connectedMerchantName = null;

        if (referralCode) {
          const merchant = await User.findOne({
            invitationCode: referralCode,
            role: 'merchant',
          }).select('name');
          connectedMerchantName = merchant?.name || null;
        }

        return {
          ...txn.toObject(),
          connectedMerchantName,
        };
      })
    );

    return NextResponse.json(
      {
        transactions,
        totalAssessmentReward,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();

    const { transactionId, status } = await request.json();

    if (!transactionId) {
      return NextResponse.json(
        { message: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    const user = await getUserFromToken(request);

    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'super-admin' &&
        user.role !== 'merchant')
    ) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return NextResponse.json(
        { message: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (transaction.status !== 'pending') {
      return NextResponse.json(
        {
          message: `Cannot approve transaction in '${transaction.status}' status.`,
        },
        { status: 400 }
      );
    }

    transaction.status = status;
    await transaction.save();

    return NextResponse.json(
      { message: 'Transaction approved successfully', transaction },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('del');

    if (!id) {
      return NextResponse.json(
        { message: 'Missing transaction ID' },
        { status: 400 }
      );
    }

    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return NextResponse.json(
        { message: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (
      user.role !== 'super-admin' &&
      transaction.user.toString() !== user._id.toString()
    ) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    await transaction.deleteOne();

    return NextResponse.json(
      { message: 'Transaction deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
