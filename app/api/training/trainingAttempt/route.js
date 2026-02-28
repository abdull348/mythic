import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Attempt from '@/models/TrainingAttempt';
import Assessment from '@/models/Assessment';
import TrainingLog from '@/models/TrainingLog';
import User from '@/models/User';
import LevelConfig from '@/models/LevelConfig';

export async function POST(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { assessmentId, answers } = await req.json();
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    const levelConfig = await LevelConfig.findOne({ level: user.level });
    if (!levelConfig) {
      return NextResponse.json(
        { error: `Level config for ${user.level} not found.` },
        { status: 500 }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAttempts = await TrainingLog.countDocuments({
      userId: user._id,
      date: { $gte: today },
      rewardStatus: { $ne: 'rejected' },
    });

    if (todayAttempts >= levelConfig.dailyLimit) {
      return NextResponse.json(
        { error: `Daily training limit of ${levelConfig.dailyLimit} reached.` },
        { status: 400 }
      );
    }

    const attempt = await Attempt.create({
      userId: user._id,
      assessmentId,
      answers,
      reward: levelConfig.reward,
      rewardStatus: 'pending',
      submittedAt: new Date(),
    });

    await TrainingLog.create({
      userId: user._id,
      assessmentId,
      reward: levelConfig.reward,
      rewardStatus: 'pending',
      level: user.level,
      date: new Date(),
    });

    const completedTrainings = await TrainingLog.countDocuments({
      userId: user._id,
      level: user.level,
    });

    await User.findByIdAndUpdate(
      user._id,
      { $addToSet: { trainingDone: user.level } },
      { new: true }
    );

    return NextResponse.json({
      message: 'Training attempt submitted and reward pending approval.',
      attempt,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  await connectDB();

  const user = await getUserFromToken(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const allowedRoles = ['admin', 'super-admin', 'merchant'];
  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Access restricted' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const userIdFromQuery = searchParams.get('userId');
  let filter = {};

  if (userIdFromQuery) {
    try {
      const userObjectId = new mongoose.Types.ObjectId(userIdFromQuery);
      filter = { userId: userObjectId };
    } catch (err) {
      return NextResponse.json({ attempts: [] });
    }
  } else if (user.role === 'admin') {
    const merchants = await User.find({
      referralCode: user.invitationCode,
      role: 'merchant',
    }).select('invitationCode');

    const merchantInvitationCodes = merchants.map((m) => m.invitationCode);

    const users = await User.find({
      referralCode: { $in: merchantInvitationCodes },
      role: 'user',
    }).select('_id');

    const userIds = users.map((u) => u._id);
    filter = { userId: { $in: userIds } };
  } else if (user.role === 'merchant') {
    const users = await User.find({
      referralCode: user.invitationCode,
      role: 'user',
    }).select('_id');

    const userIds = users.map((u) => u._id);
    filter = { userId: { $in: userIds } };
  }

  const attempts = await Attempt.find(filter)
    .populate({
      path: 'userId',
      select: 'name email level referralCode',
    })
    .populate({
      path: 'assessmentId',
      select: 'title category reward',
    })
    .populate({
      path: 'answers.questionId',
      select: 'text category imageUrl videoUrl',
    })
    .sort({ submittedAt: -1 });

  if (userIdFromQuery && attempts.length === 0) {
    return NextResponse.json({ attempts: [] });
  }

  const enrichedAttempts = await Promise.all(
    attempts.map(async (attempt) => {
      const user = attempt.userId;
      let merchantName = null;
      let adminName = null;

      if (user?.referralCode) {
        const merchant = await User.findOne({
          invitationCode: user.referralCode,
          role: 'merchant',
        }).select('name referralCode');

        merchantName = merchant?.name || null;

        if (merchant?.referralCode) {
          const admin = await User.findOne({
            invitationCode: merchant.referralCode,
            role: 'admin',
          }).select('name');

          adminName = admin?.name || null;
        }
      }

      return {
        ...attempt.toObject(),
        userLevel: user?.level || null,
        assessmentLevel: attempt.assessmentId?.category || null,
        merchantName,
        adminName,
      };
    })
  );

  const groupedByLevel = enrichedAttempts.reduce((acc, attempt) => {
    const level = attempt.assessmentLevel || 'unknown';
    if (!acc[level]) acc[level] = [];
    acc[level].push(attempt);
    return acc;
  }, {});

  return NextResponse.json({
    groupedByLevel,
    attempts: enrichedAttempts,
  });
}
