import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import ExchangeRequest from '@/models/ExchangeRequest';
import Attempt from '@/models/TrainingAttempt';
import User from '@/models/User';
import mongoose from 'mongoose';

export async function POST(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { coinsAmount, usdtAmount } = await req.json();

    if (
      !coinsAmount ||
      isNaN(coinsAmount) ||
      coinsAmount <= 0 ||
      !usdtAmount ||
      isNaN(usdtAmount)
    ) {
      return NextResponse.json(
        { error: 'Invalid number of coins' },
        { status: 400 }
      );
    }

    // ✅ Ensure userId is ObjectId
    const userObjectId = new mongoose.Types.ObjectId(user._id);

    // ✅ Calculate user's approved coin balance
    const result = await Attempt.aggregate([
      {
        $match: {
          userId: userObjectId,
          rewardType: 'coin',
          rewardStatus: 'approved',
        },
      },
      {
        $group: {
          _id: null,
          totalCoins: { $sum: '$reward' },
        },
      },
    ]);

    const totalCoins = result.length > 0 ? result[0].totalCoins : 0;

    // ✅ Check if user has enough coins
    if (coinsAmount > totalCoins) {
      return NextResponse.json(
        { error: 'Not enough coins to exchange' },
        { status: 400 }
      );
    }

    // ✅ Create exchange request with pending status
    const exchange = await ExchangeRequest.create({
      userId: userObjectId,
      coinsAmount,
      usdtAmount,
      status: 'pending',
    });

    return NextResponse.json(
      { message: 'Exchange request created successfully', exchange },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// 🟢 GET exchange requests based on role hierarchy
export async function GET(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = user.role;
    const userId = new mongoose.Types.ObjectId(user._id);
    let exchanges = [];

    // 🟣 SUPER ADMIN → See all
    if (userRole === 'super-admin') {
      exchanges = await ExchangeRequest.find()
        .populate('userId', 'name email role invitationCode referralCode')
        .sort({ createdAt: -1 });

      return NextResponse.json(
        { message: 'All exchange requests fetched', exchanges },
        { status: 200 }
      );
    }

    // 🟠 ADMIN → Get users referred by merchants connected to this admin
    if (userRole === 'admin') {
      // Get all merchants connected with this admin
      const merchants = await User.find({
        role: 'merchant',
        referralCode: user.invitationCode,
      }).select('_id referralCode');

      const merchantInvitationCode = merchants.map((m) => m.invitationCode);

      // Get users connected with those merchants
      const users = await User.find({
        role: 'user',
        referralCode: { $in: merchantInvitationCode },
      }).select('_id');

      const userIds = users.map((u) => u._id);

      exchanges = await ExchangeRequest.find({ userId: { $in: userIds } })
        .populate('userId', 'name email role invitationCode referralCode')
        .sort({ createdAt: -1 });

      return NextResponse.json(
        { message: 'Admin-level exchange requests fetched', exchanges },
        { status: 200 }
      );
    }

    // 🟡 MERCHANT → Get users connected with this merchant
    if (userRole === 'merchant') {
      const users = await User.find({
        role: 'user',
        referralCode: user.invitationCode,
      }).select('_id');

      const userIds = users.map((u) => u._id);

      exchanges = await ExchangeRequest.find({ userId: { $in: userIds } })
        .populate('userId', 'name email role invitationCode referralCode')
        .sort({ createdAt: -1 });

      return NextResponse.json(
        { message: 'Merchant-level exchange requests fetched', exchanges },
        { status: 200 }
      );
    }

    // 🟢 USER → Only their own exchange requests
    exchanges = await ExchangeRequest.find({ userId })
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    return NextResponse.json(
      { message: 'User exchange requests fetched', exchanges },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
