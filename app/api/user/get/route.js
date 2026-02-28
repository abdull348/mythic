import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import Attempt from '@/models/TrainingAttempt';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const userType = searchParams.get('user');
    const userId = searchParams.get('userId');

    const currentUser = await getUserFromToken(request);
    if (!currentUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const role = currentUser.role;
    const isSuper = role === 'super-admin';
    const isAdmin = role === 'admin';
    const isMerchant = role === 'merchant';

    if (userId) {
      const user = await User.findById(userId)
        .select('-password -withdrawPassword')
        .lean();
      if (!user)
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );

      const merchant = await User.findOne({
        invitationCode: user.referralCode,
      }).lean();
      return NextResponse.json(
        { user: { ...user, merchant: merchant || null } },
        { status: 200 }
      );
    }

    if (userType === 'userCount') {
      let userCount = 0,
        adminCount = 0,
        merchantCount = 0;
      let depositCount = 0,
        withdrawalCount = 0;
      let userIds = [];

      if (isSuper) {
        [userCount, adminCount, merchantCount] = await Promise.all([
          User.countDocuments({ role: 'user' }),
          User.countDocuments({ role: 'admin' }),
          User.countDocuments({ role: 'merchant' }),
        ]);

        userIds = (await User.find({ role: 'user' }).select('_id').lean()).map(
          (u) => u._id
        );
      } else if (isAdmin) {
        const merchants = await User.find({
          role: 'merchant',
          referralCode: currentUser.invitationCode,
        })
          .select('invitationCode')
          .lean();
        merchantCount = merchants.length;

        const merchantCodes = merchants.map((m) => m.invitationCode);
        const users = await User.find({
          role: 'user',
          referralCode: { $in: merchantCodes },
        })
          .select('_id')
          .lean();
        userCount = users.length;
        userIds = users.map((u) => u._id);
      } else if (isMerchant) {
        const users = await User.find({
          role: 'user',
          referralCode: currentUser.invitationCode,
        })
          .select('_id')
          .lean();
        userCount = users.length;
        userIds = users.map((u) => u._id);
      } else {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
      }

      const { totalDeposit, totalWithdrawal } =
        await calculateDepositWithdrawal(userIds);

      return NextResponse.json(
        {
          counts: {
            users: userCount,
            admins: isSuper ? adminCount : 0,
            merchants: isSuper ? merchantCount : isAdmin ? merchantCount : 0,
            deposits: parseFloat(totalDeposit.toFixed(2)),
            withdrawals: parseFloat(totalWithdrawal.toFixed(2)),
          },
        },
        { status: 200 }
      );
    }

    let filter = {};
    let allowed = false;

    if (userType === 'admins') {
      if (isSuper) {
        allowed = true;
        filter = { role: 'admin', _id: { $ne: currentUser._id } };
      }
    } else if (userType === 'users') {
      if (isSuper || isAdmin) {
        allowed = true;
        const merchantQuery = isAdmin
          ? { referralCode: currentUser.invitationCode, role: 'merchant' }
          : { role: 'merchant' };
        const merchants = await User.find(merchantQuery)
          .select('invitationCode')
          .lean();
        const merchantCodes = merchants.map((m) => m.invitationCode);
        filter = { role: 'user', referralCode: { $in: merchantCodes } };
      } else if (isMerchant) {
        allowed = true;
        filter = { role: 'user', referralCode: currentUser.invitationCode };
      }
    } else if (userType === 'merchant') {
      if (isSuper || isAdmin) {
        allowed = true;
        filter = isSuper
          ? { role: 'merchant' }
          : { role: 'merchant', referralCode: currentUser.invitationCode };
      }
    }

    if (!allowed)
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    let users = await User.find(filter).select('-password').lean();

    if (userType === 'users') {
      const userIds = users.map((u) => u._id);

      const [transactions, rewards] = await Promise.all([
        Transaction.find({
          user: { $in: userIds },
          status: 'completed',
        }).lean(),
        Attempt.find({
          userId: { $in: userIds },
          rewardStatus: 'approved',
        }).lean(),
      ]);

      const rewardMap = {},
        txMap = {};
      rewards.forEach(
        (r) =>
          (rewardMap[r.userId.toString()] =
            (rewardMap[r.userId.toString()] || 0) + (r.reward || 0))
      );
      transactions.forEach((tx) => {
        const id = tx.user.toString();
        if (!txMap[id]) txMap[id] = [];
        txMap[id].push(tx);
      });

      const merchantList = await User.find({ role: 'merchant' })
        .select('invitationCode name email')
        .lean();
      const merchantMap = Object.fromEntries(
        merchantList.map((m) => [m.invitationCode?.toLowerCase(), m])
      );

      users = users.map((user) => {
        const key = user.referralCode?.toLowerCase();
        const merchant = merchantMap[key] || null;
        const userTxs = txMap[user._id.toString()] || [];
        const reward = rewardMap[user._id.toString()] || 0;

        const wallet = userTxs.reduce((acc, tx) => {
          if (tx.transactionType === 'deposit') acc += tx.deposit?.amount || 0;
          else if (tx.transactionType === 'withdrawal')
            acc -= tx.withdrawal?.amount || 0;
          else if (
            ['reward', 'account_setup_reward'].includes(tx.transactionType)
          )
            acc += tx.reward || 0;
          else if (tx.transactionType === 'purchase') acc -= tx.purchase || 0;
          return acc;
        }, reward);

        return {
          ...user,
          merchantName: merchant?.name || null,
          merchantEmail: merchant?.email || null,
          walletBalance: wallet,
          withdrawPassword: user.withdrawPassword || null,
        };
      });
    }

    if (userType === 'merchant') {
      const merchantCodes = users.map((u) => u.invitationCode).filter(Boolean);

      const connectedCounts = await User.aggregate([
        { $match: { role: 'user', referralCode: { $in: merchantCodes } } },
        { $group: { _id: '$referralCode', count: { $sum: 1 } } },
      ]);

      const countMap = Object.fromEntries(
        connectedCounts.map((c) => [c._id, c.count])
      );

      users = users.map((u) => ({
        ...u,
        connectedUsers: countMap[u.invitationCode] || 0,
      }));
    }

    const responseKey =
      userType === 'merchant'
        ? 'merchants'
        : userType === 'admins'
        ? 'admins'
        : 'users';

    return NextResponse.json({ [responseKey]: users }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}

async function calculateDepositWithdrawal(userIds) {
  const [transactions, attempts] = await Promise.all([
    Transaction.find({ user: { $in: userIds }, status: 'completed' }),
    Attempt.find({ userId: { $in: userIds }, rewardStatus: 'approved' }),
  ]);

  let totalDeposit = 0;
  let totalWithdrawal = 0;

  transactions.forEach((tx) => {
    if (tx.transactionType === 'deposit' && tx.deposit) {
      totalDeposit += tx.deposit.amount || 0;
    }
    if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
      totalWithdrawal += tx.withdrawal.amount || 0;
    }
    if (['reward', 'account_setup_reward'].includes(tx.transactionType)) {
      totalDeposit += tx.reward || 0;
    }
    if (tx.transactionType === 'purchase') {
      totalDeposit -= tx.purchase || 0;
    }
  });

  const assessmentReward = attempts.reduce(
    (sum, attempt) => sum + (attempt.reward || 0),
    0
  );
  totalDeposit += assessmentReward;

  return { totalDeposit, totalWithdrawal };
}
