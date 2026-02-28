import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import JoinTradingModel from '@/models/JoinTradingModel';
import TradingModel from '@/models/TradingModel';
import mongoose from 'mongoose';

const MODEL_PLANS = {
  G1: ['profit'],
  F1: ['profit'],
  E1: ['loss', 'profit'],
  D1: ['loss', 'loss', 'loss', 'profit'],
  GENERIC: ['profit'],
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
    return existingPlan;
  }
  const code = detectModelCode(tradingName);
  return MODEL_PLANS[code] || MODEL_PLANS.GENERIC;
};

const createRoundHistory = (plan) =>
  plan.map((type, idx) => ({
    roundNumber: idx + 1,
    type,
    status: 'pending',
    resultAmount: 0,
  }));

const computeRoundValue = (tradingModel, round) => {
  if (round?.resultAmount) return round.resultAmount;
  const base = Math.abs(tradingModel.realTimeProfit || 0);
  const fallback = tradingModel.amount || 0;
  const magnitude = base > 0 ? base : fallback;
  return round?.type === 'loss' ? -Math.abs(magnitude) : Math.abs(magnitude);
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

    if (!tradingModelId) {
      return NextResponse.json(
        { error: 'Missing tradingModelId' },
        { status: 400 }
      );
    }

    const tradingModel = await TradingModel.findById(tradingModelId);
    if (!tradingModel) {
      return NextResponse.json(
        { error: 'Trading model not found' },
        { status: 404 }
      );
    }

    const joinRequest = await JoinTradingModel.findOne({
      userId: new mongoose.Types.ObjectId(user._id),
      tradingModelId: new mongoose.Types.ObjectId(tradingModelId),
    })
      .sort({ createdAt: -1 })
      .lean();

    const plan = buildRoundPlan(
      tradingModel.tradingName,
      joinRequest?.roundPlan
    );
    const history =
      joinRequest?.roundHistory?.length > 0
        ? joinRequest.roundHistory
        : createRoundHistory(plan);

    const generateGraphData = (profitValue, isProfitType, roundLabel) => {
      const dataPoints = [];
      const numPoints = 7;
      const baseValue = Math.abs(profitValue);

      if (baseValue === 0) {
        for (let i = 0; i < numPoints; i++) {
          dataPoints.push({
            name: `Day ${i + 1}`,
            value: 0,
            profit: 0,
            loss: 0,
          });
        }
        return dataPoints;
      }

      const seed = Math.floor(baseValue * 1000) % 1000;

      for (let i = 0; i < numPoints; i++) {
        const progress = (i / (numPoints - 1)) * 100;

        let value;
        if (isProfitType) {
          const startPercent = 0.05;
          const endPercent = 1.0;
          const currentPercent =
            startPercent + (endPercent - startPercent) * (progress / 100);
          value = baseValue * currentPercent;

          const variationSeed = (seed + i * 17) % 100;
          const variation = (baseValue * 0.08 * variationSeed) / 100;
          value = value + variation - baseValue * 0.04;
          value = Math.max(0, value);
        } else {
          const startPercent = -0.05;
          const endPercent = -1.0;
          const currentPercent =
            startPercent + (endPercent - startPercent) * (progress / 100);
          value = baseValue * currentPercent;

          const variationSeed = (seed + i * 17) % 100;
          const variation = (baseValue * 0.08 * variationSeed) / 100;
          value = value - variation + baseValue * 0.04;
          value = Math.min(0, value);
        }

        const rounded = Math.round(value * 100) / 100;

        dataPoints.push({
          name: `${roundLabel} • Step ${i + 1}`,
          profit: isProfitType ? Math.abs(rounded) : 0,
          loss: isProfitType ? 0 : Math.abs(rounded),
        });
      }

      return dataPoints;
    };

    let graphData = [];
    let hasProfitRounds = false;
    let hasLossRounds = false;

    history.forEach((round) => {
      if (round.type === 'profit') hasProfitRounds = true;
      if (round.type === 'loss') hasLossRounds = true;
      const roundValue = computeRoundValue(tradingModel, round);
      const roundLabel = `Round ${round.roundNumber} (${round.type})`;
      const roundPoints = generateGraphData(
        Math.abs(roundValue),
        roundValue >= 0,
        roundLabel
      );
      graphData = graphData.concat(roundPoints);
    });

    let graphType = 'neutral';
    if (hasProfitRounds && hasLossRounds) graphType = 'mixed';
    else if (hasProfitRounds) graphType = 'profit';
    else if (hasLossRounds) graphType = 'loss';

    return NextResponse.json({
      success: true,
      tradingModelId: tradingModel._id,
      tradingModelName: tradingModel.tradingName,
      graphType,
      hasGraph: graphData.length > 0,
      data: graphData,
      metadata: {
        amount: tradingModel.amount || 0,
        leverage: tradingModel.leverage || 0,
        EPR: tradingModel.EPR || 0,
        status: joinRequest?.status || 'not_joined',
        completedAt: joinRequest?.completedAt || null,
        rounds: history,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}
