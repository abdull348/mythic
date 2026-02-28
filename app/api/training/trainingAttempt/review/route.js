import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';
import Attempt from '@/models/TrainingAttempt';
import TrainingLog from '@/models/TrainingLog';
import LevelConfig from '@/models/LevelConfig';

export async function POST(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'super-admin' &&
        user.role !== 'merchant')
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { attemptId, action, reward, rewardType } = await req.json();

    if (!['approve', 'reject', 'declined'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (rewardType && !['coin', 'usdt'].includes(rewardType)) {
      return NextResponse.json(
        { error: 'Invalid reward type. Must be coin or usdt' },
        { status: 400 }
      );
    }

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    const numericReward = Number(reward);

    if (action === 'declined') {
      await Promise.all([
        Attempt.deleteOne({ _id: attemptId }),
        TrainingLog.deleteMany({
          userId: attempt.userId,
          assessmentId: attempt.assessmentId,
        }),
      ]);

      return NextResponse.json({
        message: 'Attempt declined and removed successfully.',
      });
    }

    attempt.rewardStatus = action === 'approve' ? 'approved' : 'declined';
    attempt.reward = numericReward;
    if (rewardType) {
      attempt.rewardType = rewardType;
    }
    await attempt.save();

    if (action === 'approve') {
      const trainingLog = await TrainingLog.findOne({
        userId: attempt.userId,
        assessmentId: attempt.assessmentId,
        rewardStatus: 'pending',
      });

      if (trainingLog) {
        trainingLog.rewardStatus = 'approved';

        if (rewardType) {
          trainingLog.rewardType = rewardType;
        }

        const userDoc = await User.findById(attempt.userId);
        if (userDoc && userDoc.level) {
          trainingLog.level = userDoc.level;
        }

        await trainingLog.save();
      }

      const userDoc = await User.findById(attempt.userId);
      if (userDoc) {
        const levelConfig = await LevelConfig.findOne({ level: userDoc.level });
        const completedTrainings = await TrainingLog.countDocuments({
          userId: userDoc._id,
          level: userDoc.level,
          rewardStatus: 'approved',
        });

        if (
          levelConfig &&
          completedTrainings >= levelConfig.requiredTrainings &&
          levelConfig.nextLevel
        ) {
          const updatedUser = await User.findByIdAndUpdate(
            userDoc._id,
            { level: levelConfig.nextLevel },
            { new: true }
          );
        }
      }
    }

    return NextResponse.json({
      message: `Attempt ${
        action === 'approve' ? 'approved' : 'rejected'
      } successfully.`,
      attempt,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
