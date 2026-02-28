import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';
import mongoose from 'mongoose';

const { ObjectId } = mongoose.Types;

export async function POST(request) {
  try {
    await connectDB();

    const { methodType, amount, withdrawPassword, accountDocumentId } =
      await request.json();

    const user = await getUserFromToken(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const foundUser = await User.findById(user._id);
    if (!foundUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (withdrawPassword !== foundUser.withdrawPassword) {
      return NextResponse.json(
        { message: 'Invalid withdrawal password' },
        { status: 400 }
      );
    }

    const transactions = await Transaction.find({ user: user._id });
    let walletBalance = transactions.reduce((acc, tx) => {
      if (tx.status !== 'completed') return acc;

      if (tx.transactionType === 'deposit' && tx.deposit) {
        return acc + (tx.deposit.amount || 0);
      }
      if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
        return acc - (tx.withdrawal.amount || 0);
      }
      if (tx.transactionType === 'reward') {
        return acc + (tx.reward || 0);
      }
      if (tx.transactionType === 'purchase') {
        return acc - (tx.purchase || 0);
      }
      if (tx.transactionType === 'account_setup_reward') {
        return acc + (tx.reward || 0);
      }

      return acc;
    }, 0);

    const approvedAttempts = await TrainingAttempt.find({
      userId: user._id,
      rewardStatus: 'approved',
    });

    const totalAssessmentReward = approvedAttempts.reduce(
      (sum, attempt) => sum + (attempt.reward || 0),
      0
    );

    walletBalance += totalAssessmentReward;

    if (walletBalance < amount) {
      return NextResponse.json(
        {
          message: `Insufficient balance. You have ${walletBalance.toFixed(
            2
          )} available. You can withdraw up to this amount.`,
          currentBalance: walletBalance,
        },
        { status: 400 }
      );
    }

    let accountId, methodId;
    if (
      typeof accountDocumentId === 'string' &&
      accountDocumentId.includes('-')
    ) {
      [accountId, methodId] = accountDocumentId.split('-');
    } else {
      return NextResponse.json(
        { message: 'Invalid accountDocumentId format (expected "id1-id2")' },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(accountId) || !ObjectId.isValid(methodId)) {
      return NextResponse.json(
        { message: 'Invalid ObjectId(s)' },
        { status: 400 }
      );
    }

    const withdrawal = await Transaction.create({
      user: user._id,
      transactionType: 'withdrawal',
      withdrawal: {
        methodType,
        amount,
        accountDocumentId: new ObjectId(accountId),
        methodTypeId: new ObjectId(methodId),
      },
      status: 'pending',
    });

    try {
      await Notification.create({
        receiverType: 'admin',
        sender: user._id,
        title: 'Withdrawal Request',
        message: `${
          foundUser.name || foundUser.email
        } requested a withdrawal of $${amount}`,
        type: 'withdrawal',
        priority: 'high',
        context: {
          withdrawalId: withdrawal._id,
          userId: user._id,
          amount,
        },
      });
    } catch (notifyErr) {
      console.error('❌ Failed to create withdrawal notification:', notifyErr);
    }

    return NextResponse.json(withdrawal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
