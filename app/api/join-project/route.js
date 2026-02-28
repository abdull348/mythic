import connectDB from '@/lib/db';
import JoinProject from '@/models/JoinProject';
import Notification from '@/models/Notification';
import Project from '@/models/Project';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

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
    const { projectId } = body;
    if (!projectId) {
      return new Response(JSON.stringify({ error: 'projectId is required' }), {
        status: 400,
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404,
      });
    }

    const transactions = await Transaction.find({ user: user._id });
    let walletBalance = transactions.reduce((acc, tx) => {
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

    const approvedAttempts = await TrainingAttempt.find({
      userId: user._id,
      rewardStatus: 'approved',
    });

    const totalAssessmentReward = approvedAttempts.reduce(
      (sum, attempt) => sum + (attempt.reward || 0),
      0
    );

    walletBalance += totalAssessmentReward;

    const requiredAmount = project.securityDeposit || 0;
    if (walletBalance < requiredAmount) {
      return new Response(
        JSON.stringify({
          error: `Insufficient balance. You need $${requiredAmount}, but have only $${walletBalance}.`,
        }),
        { status: 402 }
      );
    }

    const joinRequest = await JoinProject.create({
      projectId,
      userId: user._id,
      status: 'pending',
    });

    await Notification.create({
      receiverType: 'admin',
      sender: user._id,
      title: 'Project Join Request',
      message: `${user.name || user.email} requested to join project "${
        project.name || project.projectName
      }"`,
      type: 'project-join',
      priority: 'medium',
      context: {
        projectJoinId: joinRequest._id,
        projectId: project._id,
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

    let query = {};

    if (user.role === 'user') {
      query.userId = user._id;
    } else if (user.role === 'merchant') {
      const connectedUsers = await User.find({
        referralCode: user.invitationCode,
        role: 'user',
      }).select('_id');

      query.userId = { $in: connectedUsers.map((u) => u._id) };
    } else if (user.role === 'admin') {
      const merchants = await User.find({
        referralCode: user.invitationCode,
        role: 'merchant',
      }).select('invitationCode');

      const merchantCodes = merchants.map((m) => m.invitationCode);

      const connectedUsers = await User.find({
        referralCode: { $in: merchantCodes },
        role: 'user',
      }).select('_id');

      query.userId = { $in: connectedUsers.map((u) => u._id) };
    } else if (user.role === 'super-admin') {
      query = {};
    } else {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }

    const joinRequests = await JoinProject.find(query)
      .populate({
        path: 'projectId',
        populate: {
          path: 'userId',
          select: 'name email role invitationCode referralCode',
        },
      })
      .populate('userId');

    return new Response(JSON.stringify(joinRequests), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function PATCH(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);
    if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }
    const body = await request.json();
    const { _id, status, notes } = body;
    if (!_id || !status) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }
    const updated = await JoinProject.findByIdAndUpdate(
      _id,
      { status, notes },
      { new: true }
    );
    if (!updated) {
      return new Response(JSON.stringify({ error: 'JoinProject not found' }), {
        status: 404,
      });
    }
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
