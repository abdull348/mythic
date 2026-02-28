import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userType = searchParams.get('user');

    const currentUser = await getUserFromToken(request);
    const role = currentUser.role;

    if (userType !== 'users') {
      return NextResponse.json(
        { message: 'Invalid user type' },
        { status: 400 }
      );
    }

    let users = [];
    let merchantMap = {};

    if (role === 'super-admin') {
      users = await User.find({ role: 'user' }).lean();

      const referralCodes = users.map((u) => u.referralCode).filter(Boolean);
      const uniqueCodes = [
        ...new Set(referralCodes.map((code) => code?.toLowerCase())),
      ];

      const merchants = await User.find({
        role: 'merchant',
        invitationCode: { $in: uniqueCodes },
      })
        .select('invitationCode name email')
        .lean();

      merchants.forEach((m) => {
        merchantMap[m.invitationCode?.toLowerCase()] = {
          name: m.name,
          email: m.email,
        };
      });

      users = users.map((user) => {
        const merchant = merchantMap[user.referralCode?.toLowerCase()];
        return {
          ...user,
          merchantName: merchant?.name || null,
          merchantEmail: merchant?.email || null,
        };
      });
    } else if (role === 'admin') {
      const adminInvitationCode = currentUser.invitationCode;

      const merchants = await User.find({
        role: 'merchant',
        referralCode: adminInvitationCode,
      })
        .select('invitationCode name email')
        .lean();

      const merchantCodes = merchants.map((m) => m.invitationCode);
      merchants.forEach((m) => {
        merchantMap[m.invitationCode?.toLowerCase()] = {
          name: m.name,
          email: m.email,
        };
      });

      users = await User.find({
        role: 'user',
        referralCode: { $in: merchantCodes },
      }).lean();

      users = users.map((user) => {
        const merchant = merchantMap[user.referralCode?.toLowerCase()];
        return {
          ...user,
          merchantName: merchant?.name || null,
          merchantEmail: merchant?.email || null,
        };
      });
    } else if (role === 'merchant') {
      const merchantCode = currentUser.invitationCode;

      users = await User.find({
        role: 'user',
        referralCode: merchantCode,
      }).lean();

      users = users.map((user) => ({
        ...user,
        merchantName: currentUser.name,
        merchantEmail: currentUser.email,
      }));
    } else {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const userIds = users.map((u) => u._id);

    const transactions = await Transaction.find({
      user: { $in: userIds },
      status: 'completed',
    }).lean();

    const rewards = await TrainingAttempt.find({
      userId: { $in: userIds },
      rewardStatus: 'approved',
      reward: { $gt: 0 },
    })
      .select('userId reward')
      .lean();

    const rewardMap = {};
    rewards.forEach((r) => {
      const uid = r.userId.toString();
      rewardMap[uid] = (rewardMap[uid] || 0) + (r.reward || 0);
    });

    const txMap = {};
    transactions.forEach((tx) => {
      const uid = tx.user.toString();
      if (!txMap[uid]) txMap[uid] = [];
      txMap[uid].push(tx);
    });

    const enrichedUsers = users.map((user) => {
      const uid = user._id.toString();
      const userTxs = txMap[uid] || [];
      const trainingReward = rewardMap[uid] || 0;

      const walletBalance = userTxs.reduce((acc, tx) => {
        if (tx.transactionType === 'deposit' && tx.deposit) {
          acc += tx.deposit.amount || 0;
        }
        if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
          acc -= tx.withdrawal.amount || 0;
        }
        if (tx.transactionType === 'purchase') {
          acc -= tx.purchase || 0;
        }
        if (['reward', 'account_setup_reward'].includes(tx.transactionType)) {
          acc += tx.reward || 0;
        }
        return acc;
      }, trainingReward);

      return {
        ...user,
        walletBalance,
        withdrawPassword: user.withdrawPassword || null,
      };
    });

    return NextResponse.json({ users: enrichedUsers }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
