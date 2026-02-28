import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import JoinTradingModel from '@/models/JoinTradingModel';
import TradingModel from '@/models/TradingModel';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';
import User from '@/models/User';
import mongoose from 'mongoose';

const MODEL_PLANS = {
  G1: ['profit'],
  F1: ['profit'],
  E1: ['loss', 'profit'],
  D1: ['loss', 'loss', 'loss', 'profit'],
  GENERIC: ['profit'],
};

const STATUS_MESSAGES = {
  pending: 'Your join request is pending approval.',
  approved: 'Round is in progress.',
  completed: 'Trading model has been completed.',
  declined: 'Your join request has been declined.',
  margin_call_required:
    'A loss round completed. Please add the required margin to continue.',
  margin_call_pending:
    'Margin top-up has been requested. Waiting for admin approval.',
  margin_call_approved:
    'Margin top-up approved. Next round will start shortly.',
};

const detectModelCode = (tradingName = '') => {
  const normalized = (tradingName || '').toUpperCase();
  if (normalized.includes('E1')) return 'E1';
  if (normalized.includes('D1')) return 'D1';
  if (normalized.includes('F1')) return 'F1';
  if (normalized.includes('G1')) return 'G1';
  return 'GENERIC';
};

const buildRoundPlan = (tradingName, existingPlan = []) => {
  if (existingPlan && existingPlan.length > 0) {
    return { code: detectModelCode(tradingName), plan: existingPlan };
  }
  const code = detectModelCode(tradingName);
  return {
    code,
    plan: MODEL_PLANS[code] || MODEL_PLANS.GENERIC,
  };
};

const createRoundHistory = (plan) =>
  plan.map((type, idx) => ({
    roundNumber: idx + 1,
    type,
    status: 'pending',
    resultAmount: 0,
  }));

const ensureRoundMetadata = (joinRequest, tradingModel) => {
  let mutated = false;
  const planInfo = buildRoundPlan(
    tradingModel?.tradingName,
    joinRequest.roundPlan
  );
  if (!joinRequest.roundPlan || joinRequest.roundPlan.length === 0) {
    joinRequest.roundPlan = planInfo.plan;
    joinRequest.totalRounds = planInfo.plan.length;
    joinRequest.modelCode = planInfo.code;
    joinRequest.currentRound = Math.min(
      joinRequest.currentRound || 1,
      planInfo.plan.length
    );
    joinRequest.roundHistory = createRoundHistory(planInfo.plan);
    mutated = true;
  } else if (
    joinRequest.totalRounds === undefined ||
    joinRequest.totalRounds === null
  ) {
    joinRequest.totalRounds = joinRequest.roundPlan.length;
    mutated = true;
  }
  return mutated;
};

const computeRoundResult = (tradingModel, roundType) => {
  const base = Math.abs(tradingModel.realTimeProfit || 0);
  const fallback = tradingModel.amount || 0;
  const magnitude = base > 0 ? base : fallback;
  return roundType === 'loss' ? -Math.abs(magnitude) : Math.abs(magnitude);
};

const buildMarginSnapshot = (joinRequest, tradingModel) => {
  const required =
    joinRequest.requiredMargin ?? tradingModel.requiredMargin ?? 0;
  const available =
    joinRequest.availableMargin ?? tradingModel.availableMargin ?? 0;
  const deficit =
    joinRequest.marginDeficit ?? Math.max(required - available, 0) ?? 0;

  return {
    status: joinRequest.marginCallStatus || 'none',
    required,
    available,
    deficit,
    round: joinRequest.marginCallRound,
    requestedAt: joinRequest.marginRequestedAt,
    approvedAt: joinRequest.marginApprovedAt,
  };
};

const sanitizeHistory = (history = []) =>
  history.map((item) => ({
    roundNumber: item.roundNumber,
    type: item.type,
    status: item.status,
    resultAmount: item.resultAmount,
    completedAt: item.completedAt,
  }));

const finalizeRewards = async (joinRequest, tradingModel) => {
  const now = new Date();
  const initialAmount = tradingModel.amount || 0;
  const realTimeProfit = tradingModel.realTimeProfit || 0;
  const usdtRewardAmount = initialAmount + realTimeProfit;

  let usdtRewardSuccess = false;
  let coinRewardSuccess = false;
  const errorMessages = [];

  if (usdtRewardAmount > 0) {
    try {
      const user = await User.findById(joinRequest.userId);
      if (!user) {
        throw new Error('User not found');
      }

      const merchant = await User.findOne({
        invitationCode: user.referralCode,
      }).lean();
      const ercAddress = merchant?.ercAddress || '';

      await Transaction.create({
        user: joinRequest.userId,
        transactionType: 'deposit',
        status: 'completed',
        deposit: {
          network: 'ERC20',
          depositAddress: ercAddress,
          amount: usdtRewardAmount,
        },
        reward: usdtRewardAmount,
        createdAt: now,
        updatedAt: now,
      });

      user.walletBalance = (user.walletBalance || 0) + usdtRewardAmount;
      await user.save();
      usdtRewardSuccess = true;
    } catch (err) {
      errorMessages.push(`USDT reward failed: ${err.message}`);
    }
  }

  try {
    const portfolioInstrument = tradingModel.portfolioInstrument;
    if (portfolioInstrument) {
      const coinRewardAmount = parseFloat(portfolioInstrument) || 0;

      if (coinRewardAmount > 0) {
        await TrainingAttempt.create({
          userId: joinRequest.userId,
          reward: coinRewardAmount,
          rewardType: 'coin',
          rewardStatus: 'approved',
          submittedAt: now,
        });
        coinRewardSuccess = true;
      }
    }
  } catch (err) {
    errorMessages.push(`Coin reward failed: ${err.message}`);
  }

  joinRequest.status = 'completed';
  joinRequest.completedAt = now;
  joinRequest.roundStartedAt = null;
  joinRequest.marginCallStatus = 'none';
  joinRequest.marginCallRound = null;
  joinRequest.requiredMargin = 0;
  joinRequest.availableMargin = 0;
  joinRequest.marginDeficit = 0;

  await joinRequest.save();

  return {
    usdtRewardAmount,
    usdtRewardSuccess,
    coinRewardSuccess,
    errorMessages,
    completedAt: joinRequest.completedAt,
  };
};

const findRoundIndex = (roundHistory = [], roundNumber) => {
  return roundHistory.findIndex((round) => round.roundNumber === roundNumber);
};

const normalizeRoundDoc = (roundDoc) =>
  typeof roundDoc?.toObject === 'function' ? roundDoc.toObject() : roundDoc;

const updateHistoryStatus = (history, roundNumber, status) =>
  (history || []).map((roundDoc) => {
    const round = normalizeRoundDoc(roundDoc);
    if (round.roundNumber === roundNumber) {
      return { ...round, status };
    }
    return round;
  });

const markRoundCompletion = async (joinRequest, tradingModel) => {
  const plan = joinRequest.roundPlan || [];
  const currentRound = joinRequest.currentRound || 1;

  if (currentRound > plan.length) {
    return NextResponse.json(
      { error: 'All rounds already completed.' },
      { status: 400 }
    );
  }

  if (
    ['margin_call_required', 'margin_call_pending'].includes(joinRequest.status)
  ) {
    return NextResponse.json(
      { error: 'Cannot complete round while margin call is active.' },
      { status: 400 }
    );
  }

  const roundType = plan[currentRound - 1] || 'profit';
  const now = new Date();
  const resultAmount = computeRoundResult(tradingModel, roundType);

  const historyIndex = findRoundIndex(joinRequest.roundHistory, currentRound);
  if (historyIndex >= 0) {
    joinRequest.roundHistory[historyIndex] = {
      ...normalizeRoundDoc(joinRequest.roundHistory[historyIndex]),
      status: 'completed',
      resultAmount,
      completedAt: now,
    };
  } else {
    joinRequest.roundHistory.push({
      roundNumber: currentRound,
      type: roundType,
      status: 'completed',
      resultAmount,
      completedAt: now,
    });
  }

  joinRequest.lastRoundCompletedAt = now;
  joinRequest.roundStartedAt = null;

  if (roundType === 'loss') {
    const initialAmount = tradingModel.amount || 0;
    const requiredMargin = Math.abs(resultAmount) + initialAmount;
    const availableMargin = joinRequest.availableMargin || 0;
    joinRequest.requiredMargin = requiredMargin;
    joinRequest.marginDeficit = Math.max(requiredMargin - availableMargin, 0);
    joinRequest.marginCallStatus = 'required';
    joinRequest.marginCallRound = currentRound;
    joinRequest.status = 'margin_call_required';

    const nextRoundNumber = Math.min(currentRound + 1, plan.length);
    joinRequest.currentRound = nextRoundNumber;
    joinRequest.roundHistory = updateHistoryStatus(
      joinRequest.roundHistory,
      nextRoundNumber,
      'pending'
    );

    await joinRequest.save();

    return NextResponse.json({
      message: 'Margin call required. Please top-up to continue.',
      status: joinRequest.status,
      margin: buildMarginSnapshot(joinRequest, tradingModel),
    });
  }

  const result = await finalizeRewards(joinRequest, tradingModel);
  const message =
    result.errorMessages.length > 0
      ? `Trading model completed, but some rewards failed: ${result.errorMessages.join(
          '; '
        )}`
      : 'Trading model completed successfully. Rewards have been added to your account.';

  return NextResponse.json({
    message,
    status: joinRequest.status,
    ...result,
  });
};

const requestMarginTopup = async (joinRequest, user) => {
  if (String(joinRequest.userId) !== String(user._id)) {
    return NextResponse.json(
      { error: 'Only the owner can request a top-up.' },
      { status: 403 }
    );
  }

  if (joinRequest.marginCallStatus !== 'required') {
    return NextResponse.json(
      { error: 'Margin top-up is not required right now.' },
      { status: 400 }
    );
  }

  joinRequest.marginCallStatus = 'pending';
  joinRequest.status = 'margin_call_pending';
  joinRequest.marginRequestedAt = new Date();

  await joinRequest.save();

  return NextResponse.json({
    message: 'Margin top-up request submitted. Await admin approval.',
    status: joinRequest.status,
  });
};

const approveMarginTopup = async (joinRequest, approvedAmount = 0) => {
  if (!['required', 'pending'].includes(joinRequest.marginCallStatus)) {
    return NextResponse.json(
      { error: 'No margin call awaiting approval.' },
      { status: 400 }
    );
  }

  const nextRoundNumber = joinRequest.currentRound || 1;
  if (nextRoundNumber > joinRequest.totalRounds) {
    return NextResponse.json(
      { error: 'All rounds already completed.' },
      { status: 400 }
    );
  }

  const now = new Date();
  joinRequest.marginCallStatus = 'none';
  joinRequest.marginCallRound = null;
  joinRequest.marginApprovedAt = now;
  joinRequest.status = 'approved';
  joinRequest.requiredMargin = 0;
  joinRequest.availableMargin = approvedAmount || 0;
  joinRequest.marginDeficit = 0;
  joinRequest.roundStartedAt = now;
  joinRequest.roundHistory = updateHistoryStatus(
    joinRequest.roundHistory,
    nextRoundNumber,
    'running'
  );

  await joinRequest.save();

  return NextResponse.json({
    message: 'Margin top-up approved. Next round started.',
    status: joinRequest.status,
  });
};

const declineMarginTopup = async (joinRequest) => {
  if (!['required', 'pending'].includes(joinRequest.marginCallStatus)) {
    return NextResponse.json(
      { error: 'No margin call awaiting decision.' },
      { status: 400 }
    );
  }

  joinRequest.marginCallStatus = 'declined';
  joinRequest.status = 'declined';
  joinRequest.declinedAt = new Date();

  await joinRequest.save();

  return NextResponse.json({
    message: 'Margin top-up request declined.',
    status: joinRequest.status,
  });
};

export async function GET(req) {
  try {
    await connectDB();

    const user = await getUserFromToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const tradingModelId = searchParams.get('tradingModelId');
    const userId = user._id;
    if (!tradingModelId || !userId) {
      return NextResponse.json(
        { error: 'Missing tradingModelId or userId' },
        { status: 400 }
      );
    }

    const joinRequest = await JoinTradingModel.findOne({
      userId: new mongoose.Types.ObjectId(user._id),
      tradingModelId: new mongoose.Types.ObjectId(tradingModelId),
    })
      .sort({ createdAt: -1 })
      .populate(
        'tradingModelId',
        'tradingName EPR amount leverage time market position portfolioInstrument realTimeProfit requiredMargin availableMargin marginDeficit'
      )
      .populate('userId', 'name email');

    if (!joinRequest) {
      return NextResponse.json(
        { error: 'No join request found for this trading model.' },
        { status: 404 }
      );
    }

    const tradingModel = joinRequest.tradingModelId;

    const mutated = ensureRoundMetadata(joinRequest, tradingModel);
    if (mutated) {
      await joinRequest.save();
    }

    const margin = buildMarginSnapshot(joinRequest, tradingModel);
    const rounds = {
      current: joinRequest.currentRound || 1,
      total: joinRequest.totalRounds || 1,
      plan: joinRequest.roundPlan || [],
      history: sanitizeHistory(joinRequest.roundHistory),
    };

    const baseResponse = {
      joinId: joinRequest._id,
      tradingModelId: tradingModel._id,
      tradingModelName: tradingModel.tradingName,
      userId: joinRequest.userId._id,
      customerName: joinRequest.userId.name,
      customerEmail: joinRequest.userId.email,
      EPR: tradingModel.EPR,
      leverage: tradingModel.leverage,
      amount: tradingModel.amount,
      market: tradingModel.market,
      time: tradingModel.time,
      position: tradingModel.position,
      portfolioInstrument: tradingModel.portfolioInstrument,
      realTimeProfit: tradingModel.realTimeProfit,
      requiredMargin: tradingModel.requiredMargin,
      availableMargin: tradingModel.availableMargin,
      marginDeficit: tradingModel.marginDeficit,
      roundStartedAt: joinRequest.roundStartedAt,
      rounds,
      margin,
    };

    return NextResponse.json({
      ...baseResponse,
      status: joinRequest.status,
      approvedAt: joinRequest.approvedAt,
      completedAt: joinRequest.completedAt,
      declinedAt: joinRequest.declinedAt,
      message:
        STATUS_MESSAGES[joinRequest.status] || 'No current status available.',
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    const allowedRoles = ['admin', 'super-admin', 'merchant', 'user'];
    if (!user || !allowedRoles.includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { tradingJoinId, status, action, marginTopupAmount } = body;

    if (!tradingJoinId || (!status && !action)) {
      return NextResponse.json(
        { error: 'Missing tradingJoinId and update data' },
        { status: 400 }
      );
    }

    const joinRequest = await JoinTradingModel.findById(tradingJoinId);
    if (!joinRequest) {
      return NextResponse.json(
        { error: 'Join request not found' },
        { status: 404 }
      );
    }

    const tradingModel = await TradingModel.findById(
      joinRequest.tradingModelId
    );
    if (!tradingModel) {
      return NextResponse.json(
        { error: 'Trading model not found' },
        { status: 404 }
      );
    }

    const mutated = ensureRoundMetadata(joinRequest, tradingModel);
    if (mutated) {
      await joinRequest.save();
    }

    if (action) {
      switch (action) {
        case 'complete_round':
          return await markRoundCompletion(joinRequest, tradingModel);
        case 'request_margin_topup':
          return await requestMarginTopup(joinRequest, user);
        case 'approve_margin_topup':
          if (!['admin', 'super-admin', 'merchant'].includes(user.role)) {
            return NextResponse.json(
              { error: 'Unauthorized' },
              { status: 403 }
            );
          }
          return await approveMarginTopup(
            joinRequest,
            marginTopupAmount || joinRequest.requiredMargin
          );
        case 'decline_margin_topup':
          if (!['admin', 'super-admin', 'merchant'].includes(user.role)) {
            return NextResponse.json(
              { error: 'Unauthorized' },
              { status: 403 }
            );
          }
          return await declineMarginTopup(joinRequest);
        default:
          return NextResponse.json(
            { error: `Unknown action "${action}"` },
            { status: 400 }
          );
      }
    }

    const now = new Date();

    if (status === 'approved') {
      if (joinRequest.status !== 'pending') {
        return NextResponse.json(
          { error: 'Cannot approve — current status is not pending.' },
          { status: 400 }
        );
      }

      joinRequest.status = 'approved';
      joinRequest.approvedAt = now;
      joinRequest.roundStartedAt = now;
      const currentRoundNumber = joinRequest.currentRound || 1;
      joinRequest.roundHistory = updateHistoryStatus(
        joinRequest.roundHistory,
        currentRoundNumber,
        'running'
      );
      const roundIndex = findRoundIndex(
        joinRequest.roundHistory,
        currentRoundNumber
      );
      if (roundIndex === -1) {
        const roundType =
          joinRequest.roundPlan?.[currentRoundNumber - 1] || 'profit';
        joinRequest.roundHistory.push({
          roundNumber: currentRoundNumber,
          type: roundType,
          status: 'running',
          resultAmount: 0,
        });
      }

      await Transaction.create({
        user: joinRequest.userId,
        transactionType: 'purchase',
        status: 'completed',
        purchase: tradingModel.amount,
        createdAt: now,
        updatedAt: now,
      });

      await joinRequest.save();

      return NextResponse.json({
        message: `Trading model join status updated to '${status}'`,
        status: joinRequest.status,
        approvedAt: joinRequest.approvedAt,
        roundStartedAt: joinRequest.roundStartedAt,
      });
    }

    if (status === 'completed') {
      if (joinRequest.status !== 'approved') {
        return NextResponse.json(
          {
            error: `Cannot complete — current status is "${joinRequest.status}", expected "approved".`,
          },
          { status: 400 }
        );
      }

      const result = await finalizeRewards(joinRequest, tradingModel);
      const basePayload = {
        message:
          result.errorMessages.length > 0
            ? `Trading model completed, but some rewards failed: ${result.errorMessages.join(
                '; '
              )}`
            : 'Trading model completed successfully. Rewards have been added to your account.',

        status: joinRequest.status,
        approvedAt: joinRequest.approvedAt,
        completedAt: result.completedAt,
        usdtRewardSuccess: result.usdtRewardSuccess,
        coinRewardSuccess: result.coinRewardSuccess,
        usdtRewardAmount: result.usdtRewardAmount,
      };

      return NextResponse.json(basePayload);
    }

    if (status === 'declined' || status === 'rejected') {
      if (joinRequest.status === 'completed') {
        return NextResponse.json(
          { error: 'Cannot decline — model already completed.' },
          { status: 400 }
        );
      }

      joinRequest.status = 'declined';
      joinRequest.declinedAt = now;
      joinRequest.marginCallStatus = 'declined';

      await joinRequest.save();

      return NextResponse.json({
        message: `Trading model join status updated to '${status}'`,
        status: joinRequest.status,
        declinedAt: joinRequest.declinedAt,
      });
    }

    return NextResponse.json(
      { error: 'Invalid status value' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || 'Server error',
        details:
          process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
