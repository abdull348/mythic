import connectDB from '@/lib/db';
import JoinTradingModel from '@/models/JoinTradingModel';
import TradingModel from '@/models/TradingModel';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';

const MODEL_PLANS = {
  G1: ['profit'],
  F1: ['profit'],
  E1: ['loss', 'profit'],
  D1: ['loss', 'loss', 'loss', 'profit'],
};

const detectModelCode = (tradingName = '') => {
  if (!tradingName) return 'GENERIC';
  const normalized = tradingName.toUpperCase();
  if (normalized.includes('E1')) return 'E1';
  if (normalized.includes('D1')) return 'D1';
  if (normalized.includes('F1')) return 'F1';
  if (normalized.includes('G1')) return 'G1';
  return 'GENERIC';
};

const buildRoundPlan = (tradingName) => {
  const code = detectModelCode(tradingName);
  return {
    code,
    plan: MODEL_PLANS[code] || ['profit'],
  };
};

const createRoundHistory = (plan) =>
  plan.map((type, idx) => ({
    roundNumber: idx + 1,
    type,
    status: idx === 0 ? 'pending' : 'pending',
    resultAmount: 0,
  }));

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const body = await request.json();
    const { tradingModelId } = body;
    if (!tradingModelId) {
      return new Response(
        JSON.stringify({ error: 'tradingModelId is required' }),
        {
          status: 400,
        }
      );
    }

    const tradingModel = await TradingModel.findById(tradingModelId);
    if (!tradingModel) {
      return new Response(
        JSON.stringify({ error: 'Trading Model not found' }),
        {
          status: 404,
        }
      );
    }

    const transactions = await Transaction.find({ user: user._id });
    let walletBalance = transactions.reduce((acc, tx) => {
      if (tx.status !== 'completed') return acc;
      if (tx.transactionType === 'deposit' && tx.deposit)
        return acc + (tx.deposit.amount || 0);
      if (tx.transactionType === 'withdrawal' && tx.withdrawal)
        return acc - (tx.withdrawal.amount || 0);
      if (tx.transactionType === 'reward') return acc + (tx.reward || 0);
      if (tx.transactionType === 'purchase') return acc - (tx.purchase || 0);
      if (tx.transactionType === 'account_setup_reward')
        return acc + (tx.reward || 0);
      return acc;
    }, 0);

    const approvedUsdtAttempts = await TrainingAttempt.find({
      userId: user._id,
      rewardStatus: 'approved',
      rewardType: 'usdt',
    });

    const totalUsdtReward = approvedUsdtAttempts.reduce(
      (sum, attempt) => sum + (attempt.reward || 0),
      0
    );

    walletBalance += totalUsdtReward;

    const requiredAmount = tradingModel.amount || 0;
    if (walletBalance < requiredAmount) {
      return new Response(
        JSON.stringify({
          error: `Insufficient balance. You need $${requiredAmount}, but have only $${walletBalance}.`,
        }),
        { status: 402 }
      );
    }

    const existing = await JoinTradingModel.findOne({
      tradingModelId,
      userId: user._id,
      status: { $in: ['pending', 'approved', 'completed'] },
    });
    if (existing) {
      if (existing.status === 'completed') {
        return new Response(
          JSON.stringify({
            error:
              'You have already completed this model. Please upgrade your level before joining the next model.',
          }),
          { status: 400 }
        );
      } else if (existing.status === 'approved') {
        return new Response(
          JSON.stringify({
            error:
              'You have already joined this model. Please wait for it to complete.',
          }),
          { status: 400 }
        );
      } else {
        return new Response(
          JSON.stringify({ error: 'Already requested or awaiting approval' }),
          { status: 400 }
        );
      }
    }

    const { code, plan } = buildRoundPlan(tradingModel.tradingName);
    const joinRequest = await JoinTradingModel.create({
      tradingModelId,
      userId: user._id,
      status: 'pending',
      modelCode: code,
      currentRound: 1,
      totalRounds: plan.length,
      roundPlan: plan,
      roundHistory: createRoundHistory(plan),
    });

    await Notification.create({
      receiverType: 'admin',
      sender: user._id,
      title: 'Trading Model Join Request',
      message: `${user.name || user.email} requested to join trading model "${
        tradingModel.tradingName
      }"`,
      type: 'system',
      priority: 'normal',
      context: {
        tradingModelJoinId: joinRequest._id,
        tradingModelId: tradingModel._id,
        userId: user._id,
      },
    });

    return new Response(JSON.stringify(joinRequest), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const query =
      user.role === 'admin' || user.role === 'super-admin'
        ? {}
        : { userId: user._id };

    const joinRequests = await JoinTradingModel.find(query)
      .populate('userId', 'name email')
      .populate(
        'tradingModelId',
        'tradingName EPR amount leverage time position portfolioInstrument requiredMargin availableMargin marginDepicit'
      )
      .sort({ createdAt: -1 });

    return new Response(JSON.stringify(joinRequests), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const body = await request.json();
    const { tradingModelJoinId, status } = body;

    if (!tradingModelJoinId || !['approved', 'declined'].includes(status)) {
      return new Response(JSON.stringify({ error: 'Invalid request data' }), {
        status: 400,
      });
    }

    const joinRequest = await JoinTradingModel.findById(tradingModelJoinId);
    if (!joinRequest) {
      return new Response(JSON.stringify({ error: 'Join request not found' }), {
        status: 404,
      });
    }

    const tradingModel = await TradingModel.findById(
      joinRequest.tradingModelId
    );
    if (!tradingModel) {
      return new Response(
        JSON.stringify({ error: 'Trading model not found' }),
        { status: 404 }
      );
    }

    if (status === 'approved') {
      if (
        joinRequest.status === 'approved' ||
        joinRequest.status === 'completed'
      ) {
        return new Response(
          JSON.stringify({
            error: 'This request is already approved or completed',
          }),
          { status: 400 }
        );
      }
      const amount = tradingModel.amount || 0;

      await Transaction.create({
        user: joinRequest.userId,
        transactionType: 'purchase',
        status: 'completed',
        purchase: amount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const now = new Date();
      joinRequest.status = 'approved';
      joinRequest.approvedAt = now;
      joinRequest.roundStartedAt = now;
      if (!joinRequest.roundPlan || joinRequest.roundPlan.length === 0) {
        const { code, plan } = buildRoundPlan(tradingModel.tradingName);
        joinRequest.modelCode = code;
        joinRequest.roundPlan = plan;
        joinRequest.totalRounds = plan.length;
        joinRequest.roundHistory = createRoundHistory(plan);
      }
      joinRequest.currentRound = 1;
      joinRequest.roundHistory = joinRequest.roundHistory.map((roundDoc) => {
        const round =
          typeof roundDoc.toObject === 'function'
            ? roundDoc.toObject()
            : roundDoc;
        return {
          ...round,
          status: round.roundNumber === 1 ? 'running' : 'pending',
        };
      });
    } else {
      joinRequest.status = 'declined';
      joinRequest.declinedAt = new Date();
    }

    await joinRequest.save();

    return new Response(
      JSON.stringify({
        message: `Trading model join ${status} successfully`,
        data: joinRequest,
      }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
