import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import Order from '@/models/Order';
import User from '@/models/User';
import GPU from '@/models/GPU';
import LevelConfig from '@/models/LevelConfig';
import TrainingLog from '@/models/TrainingLog';
import Transaction from '@/models/Transaction';
import Notification from '@/models/Notification';
import TrainingAttempt from '@/models/TrainingAttempt';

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
    const { gpus, isFreeTier } = body;

    if (!Array.isArray(gpus) || gpus.length === 0) {
      return new Response(JSON.stringify({ error: 'No GPUs provided' }), {
        status: 400,
      });
    }

    // ✅ Free-tier logic
    const userDoc = await User.findById(user._id);
    const userLevel = userDoc?.level;

    let unlockedGpuCount = 0;
    if (isFreeTier) {
      const levelConfig = await LevelConfig.findOne({ level: userLevel });
      const requiredTrainings = levelConfig?.requiredTrainings || 5;
      const completedTrainings = await TrainingLog.countDocuments({
        userId: user._id,
      });

      const completionRate = (completedTrainings / requiredTrainings) * 100;
      const accessRules = {
        intern: 1,
        junior: 2,
        advanced: 2,
        senior: 3,
        expert: 3,
      };

      unlockedGpuCount = completionRate >= 80 ? accessRules[userLevel] || 0 : 0;
    }

    const orderedGpus = [];
    let totalPrice = 0;

    for (let i = 0; i < gpus.length; i++) {
      const { gpuId, selectedOptions } = gpus[i];
      const gpu = await GPU.findById(gpuId);
      if (!gpu) {
        return new Response(
          JSON.stringify({ error: `GPU with ID ${gpuId} not found` }),
          { status: 404 }
        );
      }

      if (!Array.isArray(selectedOptions) || selectedOptions.length === 0) {
        return new Response(
          JSON.stringify({ error: 'Missing selected options for GPU' }),
          { status: 400 }
        );
      }

      // ❗ Active GPU check
      const activeOrder = await Order.findOne({
        userId: user._id,
        status: { $in: ['approved', 'pending'] },
        'gpus.gpuId': gpuId,
        'gpus.selectedOptions.endTime': { $gt: new Date() },
      });

      if (activeOrder) {
        return new Response(
          JSON.stringify({
            error: `You already have an active rental for GPU: ${gpu.name}`,
          }),
          { status: 400 }
        );
      }

      // Option validation & price sum
      for (const option of selectedOptions) {
        let { duration, price, quantity } = option;

        if (typeof duration === 'string') {
          const match = duration.match(/^(\d{1,2}):([0-5][0-9])$/);
          if (match) {
            const [_, hrs, mins] = match;
            duration = parseInt(hrs, 10) + parseInt(mins, 10) / 60;
          } else {
            return new Response(
              JSON.stringify({
                error: 'Invalid duration format. Use HH:mm or number.',
              }),
              { status: 400 }
            );
          }
        } else if (typeof duration === 'number') {
          if (duration <= 0 || isNaN(duration)) {
            return new Response(
              JSON.stringify({ error: 'Duration must be a positive number.' }),
              { status: 400 }
            );
          }
        } else {
          return new Response(
            JSON.stringify({
              error: 'Duration must be a number or string in HH:mm format.',
            }),
            { status: 400 }
          );
        }

        if (
          typeof price !== 'number' ||
          typeof quantity !== 'number' ||
          quantity <= 0
        ) {
          return new Response(
            JSON.stringify({ error: 'Invalid selected option values.' }),
            { status: 400 }
          );
        }

        totalPrice += price * quantity;
        option.duration = duration; // ✅ ensure normalized duration
      }

      if (isFreeTier && i >= unlockedGpuCount) {
        return new Response(
          JSON.stringify({
            error: `You are not eligible to use GPU index ${i} in free tier`,
          }),
          { status: 403 }
        );
      }

      orderedGpus.push({
        gpuId,
        selectedOptions,
      });
    }

    // ✅ Calculate wallet balance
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

    const approvedAttempts = await TrainingAttempt.find({
      userId: user._id,
      rewardStatus: 'approved',
    });

    const totalAssessmentReward = approvedAttempts.reduce(
      (sum, attempt) => sum + (attempt.reward || 0),
      0
    );

    walletBalance += totalAssessmentReward;

    if (!isFreeTier && walletBalance < totalPrice) {
      return new Response(
        JSON.stringify({
          error: `Insufficient balance. You need $${totalPrice}, but have only $${walletBalance}.`,

          // error: 'Insufficient balance',
          // message: `You need $${totalPrice.toFixed(
          //   2
          // )} to complete this purchase, but your wallet balance is only $${walletBalance.toFixed(
          //   2
          // )}.`,
          // walletBalance: walletBalance.toFixed(2),
          // required: totalPrice.toFixed(2),
        }),
        { status: 402 }
      );
    }

    // ✅ Create Order
    const order = await Order.create({
      userId: user._id,
      gpus: orderedGpus,
      status: 'pending',
      ...(isFreeTier && { isFreeTier: true }),
      totalPrice,
    });

    // ✅ Create Notification for Admins
    await Notification.create({
      receiverType: 'admin',
      sender: user._id,
      title: 'New GPU Order',
      message: `${
        user.name || user.email
      } placed a GPU order worth $${totalPrice}`,
      type: 'gpu-order',
      priority: 'high',
      context: {
        gpuOrderId: order._id,
        userId: user._id,
        totalPrice,
      },
    });

    return new Response(JSON.stringify(order), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('id');

    // ✅ Return specific order with populated GPU info
    if (orderId) {
      const order = await Order.findById(orderId)
        .populate('userId')
        .populate('gpus.gpuId');

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json(order); // returns full order, with populated gpuId
    }

    // 🔐 Admin view: all orders
    const user = await getUserFromToken(req);
    const allowedRoles = ['admin', 'super-admin', 'merchant'];
    if (!user || !allowedRoles.includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // const orders = await Order.find().populate('userId').populate('gpus.gpuId');
    const orders = await Order.find()
      .populate('userId')
      .populate('gpus.gpuId')
      .sort({ createdAt: -1 });

    return NextResponse.json(orders, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  await connectDB();
  const user = await getUserFromToken(request);

  if (
    user.role !== 'admin' &&
    user.role !== 'super-admin' &&
    user.role !== 'merchant'
  ) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 403,
    });
  }

  const order = await Order.findByIdAndUpdate(
    params.id,
    { status: 'approved' },
    { new: true }
  );
  return new Response(JSON.stringify(order), { status: 200 });
}

export async function DELETE(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: 'Order ID is required' }), {
        status: 400,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return new Response(JSON.stringify({ error: 'Order not found' }), {
        status: 404,
      });
    }

    // ✅ Only order owner or admins can delete
    if (
      order.userId.toString() !== user._id.toString() &&
      !['admin', 'super-admin'].includes(user.role)
    ) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }

    await Order.findByIdAndDelete(id);

    return new Response(
      JSON.stringify({ message: 'Order deleted successfully' }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
