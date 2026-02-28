import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import Transaction from '@/models/Transaction';
import TrainingLog from '@/models/TrainingLog';
import User from '@/models/User';
import LevelConfig from '@/models/LevelConfig';

export async function GET(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const userDoc = await User.findById(user._id).lean();
    if (!userDoc) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
      });
    }

    const transactions = await Transaction.find({ user: user._id });
    const walletBalance = transactions.reduce((acc, tx) => {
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

    const userLevel = userDoc?.level || 'intern';
    const levelConfig = await LevelConfig.findOne({ level: userLevel });
    const requiredTrainings = levelConfig?.requiredTrainings || 5;
    const totalTrainingsCompleted = await TrainingLog.countDocuments({
      userId: user._id,
    });
    if (user.role === 'user') {
      const merchant = await User.findOne({
        invitationCode: user.referralCode,
      }).lean();

      return new Response(
        JSON.stringify({
          user: {
            ...(userDoc.toObject?.() || userDoc),
            merchant: merchant || null,
            trcAddress: merchant?.trcAddress,
            ercAddress: merchant?.ercAddress,
          },
          walletBalance,
          totalTrainingsCompleted,
          requiredTrainings,
        }),
        { status: 200 }
      );
    } else {
      return new Response(
        JSON.stringify({
          user: {
            ...(userDoc.toObject?.() || userDoc),
          },
          walletBalance,
          totalTrainingsCompleted,
          requiredTrainings,
        }),
        { status: 200 }
      );
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
