import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import ExchangeRequest from '@/models/ExchangeRequest';
import Attempt from '@/models/TrainingAttempt';

export async function POST(req) {
  try {
    await connectDB();
    const adminUser = await getUserFromToken(req);

    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!['admin', 'super-admin', 'merchant'].includes(adminUser.role)) {
      return NextResponse.json(
        { error: 'You are not authorized to approve exchange requests' },
        { status: 403 }
      );
    }

    const { exchangeId } = await req.json();
    if (!exchangeId) {
      return NextResponse.json(
        { error: 'Exchange request ID is required' },
        { status: 400 }
      );
    }

    const exchangeObjectId = new mongoose.Types.ObjectId(exchangeId);
    const exchange = await ExchangeRequest.findById(exchangeObjectId);

    if (!exchange) {
      return NextResponse.json(
        { error: 'Exchange request not found' },
        { status: 404 }
      );
    }

    if (exchange.status === 'approved') {
      return NextResponse.json(
        { error: 'This exchange request is already approved' },
        { status: 400 }
      );
    }

    let coinsToDeduct = exchange.coinsAmount;
    const attempts = await Attempt.find({
      userId: exchange.userId,
      rewardType: 'coin',
      rewardStatus: 'approved',
      reward: { $gt: 0 },
    }).sort({ submittedAt: 1 });

    for (const attempt of attempts) {
      if (coinsToDeduct <= 0) break;

      const available = attempt.reward;
      const deduction = Math.min(available, coinsToDeduct);

      attempt.reward -= deduction;

      if (attempt.reward <= 0) {
        attempt.rewardStatus = 'converted';
      }

      await attempt.save();
      coinsToDeduct -= deduction;
    }

    if (coinsToDeduct > 0) {
      console.warn(
        `⚠️ Not enough coins to fully deduct for exchange ${exchangeId}. Remaining: ${coinsToDeduct}`
      );
    } else {
      console.log(
        `✅ Deducted ${exchange.coinsAmount} coins from user attempts`
      );
    }

    exchange.status = 'approved';
    exchange.approvedBy = adminUser._id;
    await exchange.save();

    try {
      const rewardResponse = await fetch(
        `${
          process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
        }/api/transactions/reward`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: adminUser.email,
          },
          body: JSON.stringify({
            userId: exchange.userId,
            amount: parseFloat(exchange.usdtAmount),
            transactionType: 'credit',
          }),
        }
      );

      const rewardData = await rewardResponse.json();

      if (!rewardResponse.ok) {
        console.error('❌ Failed to credit reward:', rewardData);
      } else {
        console.log('✅ Reward credited to user:', rewardData);
      }
    } catch (rewardError) {
      console.error('❌ Error calling reward API:', rewardError);
    }

    return NextResponse.json(
      {
        message: 'Exchange request approved successfully',
        approvedBy: {
          id: adminUser._id,
          name: adminUser.name,
          role: adminUser.role,
        },
        exchange,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
