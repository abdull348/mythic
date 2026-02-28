import { getUserFromToken } from '@/lib/auth';
import Assessment from '@/models/Assessment';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import TrainingLog from '@/models/TrainingLog';
import LevelConfig from '@/models/LevelConfig';
import TrainingQuestion from '@/models/TrainingQuestion'; // ✅ Register the schema
import mongoose from 'mongoose';

export async function POST(req) {
  await connectDB();

  const user = await getUserFromToken(req);

  const allowedRoles = ['admin', 'super-admin', 'merchant'];
  if (!user || !allowedRoles.includes(user.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { title, category, questionIds, reward } = await req.json();
  const assessment = await Assessment.create({
    title,
    category,
    questionIds,
    reward,
    createdBy: user._id,
  });
  return NextResponse.json(assessment);
  // return [];
}

export async function GET(req) {
  await connectDB();

  const user = await getUserFromToken(req);
  const assessmentCount = parseInt(req.headers.get('count')) || 0;

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Parse searchParams from URL
  const url = new URL(req.url);
  const assessmentId = url.searchParams.get('assessmentId');

  // 🧠 Apply daily limit logic only for user role and if assessmentCount !== 1
  if (user.role === 'user' && assessmentCount !== 1) {
    const config = await LevelConfig.findOne({ level: user.level || 'intern' });
    if (!config) {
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

    if (todayAttempts >= config.dailyLimit) {
      return NextResponse.json(
        {
          error: `Daily training limit of ${config.dailyLimit} reached.`,
        },
        { status: 400 }
      );
    }
  }

  // ✅ If assessmentId is passed, return that assessment (if allowed by role)
  if (assessmentId && mongoose.Types.ObjectId.isValid(assessmentId)) {
    const assessment = await Assessment.findById(assessmentId).populate(
      'questionIds'
    );

    if (!assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // For users, only return it if it matches their level
    if (
      user.role === 'user' &&
      assessment.category !== (user.level || 'intern')
    ) {
      return NextResponse.json(
        { error: 'Unauthorized to access this assessment' },
        { status: 403 }
      );
    }

    return NextResponse.json(assessment);
    // return [];
  }

  // 🌐 Proceed with existing logic
  let assessments = [];

  if (['admin', 'super-admin', 'merchant'].includes(user.role)) {
    assessments = await Assessment.find({}).populate('questionIds');
  } else if (user.role === 'user' && assessmentCount > 0) {
    const config = await LevelConfig.findOne({ level: user.level || 'intern' });
    const limit = config?.requiredTrainings || 5;

    const allAssessments = await Assessment.find({
      category: user.level || 'intern',
    })
      .limit(limit)
      .populate('questionIds');

    const completedLogs = await TrainingLog.find({ userId: user._id }).select(
      'assessmentId'
    );
    const completedIds = completedLogs.map((log) =>
      log.assessmentId.toString()
    );

    assessments = allAssessments.map((assessment) => ({
      _id: assessment._id,
      title: assessment.title,
      category: assessment.category,
      isCompleted: completedIds.includes(assessment._id.toString()),
    }));
  } else if (user.role === 'user') {
    const attemptedLogs = await TrainingLog.find({ userId: user._id }).select(
      'assessmentId'
    );
    const attemptedIds = attemptedLogs.map((log) => log.assessmentId);

    assessments = await Assessment.find({
      category: user.level || 'intern',
      _id: { $nin: attemptedIds },
    })
      .limit(1)
      .populate('questionIds');
  }

  return NextResponse.json(assessments);
  // return [];
}

// export async function GET(req) {
//   await connectDB();
//   const user = await getUserFromToken(req);
//   const assessmentCount = request.headers.get('count');

//   if (!user) {
//     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//   }

//   let assessments;
//   if (['admin', 'super_admin', 'merchant'].includes(user.role)) {
//     assessments = await Assessment.find({}).populate('questionIds');
//   } else if (user.role === 'user' && assessmentCount > 0) {
//     assessments = await Assessment.find({ category: user.level }).limit(1).populate('questionIds');
//   } else if (user.role === 'user' && assessmentCount > 0) {
//     assessments = await Assessment.find({ category: user.level }).limit(1).populate('questionIds');

//   } else {
//     assessments = [];
//   }

//   return NextResponse.json(assessments);
// }

export async function PATCH(req) {
  await connectDB();

  const user = await getUserFromToken(req);
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { id, title, category, questionIds, reward } = await req.json();

  if (!id) {
    return NextResponse.json(
      { error: 'Assessment ID is required' },
      { status: 400 }
    );
  }

  const updatedAssessment = await Assessment.findByIdAndUpdate(
    id,
    {
      title,
      category,
      questionIds,
      reward,
      updatedAt: new Date(),
    },
    { new: true }
  ).populate('questionIds');

  if (!updatedAssessment) {
    return NextResponse.json(
      { error: 'Assessment not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(updatedAssessment);
}

export async function DELETE(req) {
  await connectDB();

  const user = await getUserFromToken(req);

  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await req.json();

  if (!id) {
    return NextResponse.json(
      { error: 'Assessment ID is required' },
      { status: 400 }
    );
  }

  const deleted = await Assessment.findByIdAndDelete(id);

  if (!deleted) {
    return NextResponse.json(
      { error: 'Assessment not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({ message: 'Assessment deleted successfully' });
}
