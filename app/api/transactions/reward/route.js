import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import Project from '@/models/Project';
import JoinProject from '@/models/JoinProject';

export async function POST(request) {
  try {
    await connectDB();

    const { userId, amount, transactionType, projectId } = await request.json();

    if (!userId || !amount || isNaN(amount)) {
      return NextResponse.json(
        { message: 'User ID and valid amount are required' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const merchant = await User.findOne({
      invitationCode: user.referralCode,
    }).lean();
    const trcAddress = merchant?.trcAddress || '';
    const ercAddress = merchant?.ercAddress || '';

    const isCredit = transactionType === 'credit';
    const transaction = {
      user: user._id,
      transactionType: isCredit ? 'deposit' : 'withdrawal',
      status: 'completed',
    };

    if (isCredit) {
      transaction.deposit = {
        network: 'ERC20',
        depositAddress: ercAddress,
        amount: parseFloat(amount),
      };
      transaction.reward = parseFloat(amount);
    } else {
      transaction.withdrawal = {
        methodType: 'cryptocurrency',
        amount: parseFloat(amount),
      };
    }

    const rewardTransaction = await Transaction.create(transaction);

    if (isCredit) {
      user.walletBalance = (user.walletBalance || 0) + parseFloat(amount);
    } else {
      user.walletBalance = (user.walletBalance || 0) - parseFloat(amount);
    }
    await user.save();

    if (projectId) {
      const project = await Project.findById(projectId);
      if (!project) {
        return NextResponse.json(
          { message: 'Project not found' },
          { status: 404 }
        );
      }

      const joinProject = await JoinProject.findOne({ projectId, userId });
      if (!joinProject) {
        return NextResponse.json(
          { message: 'JoinProject record not found' },
          { status: 404 }
        );
      }

      joinProject.reward = (joinProject.reward || 0) + parseFloat(amount);
      await joinProject.save();
    }

    return NextResponse.json(rewardTransaction, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
