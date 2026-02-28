// app/api/user/coins/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import mongoose from 'mongoose';
import Attempt from '@/models/TrainingAttempt';

export async function GET(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Ensure we match as an ObjectId
    const userObjectId = new mongoose.Types.ObjectId(user._id);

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

    return NextResponse.json(
      { userId: user._id, coins: totalCoins },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
