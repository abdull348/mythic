import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import Order from '@/models/Order';

export async function GET(req) {
  try {
    await connectDB();

    const user = await getUserFromToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const gpuId = searchParams.get('gpuId');
    const userId = searchParams.get('userId');

    if (!gpuId || !userId) {
      return NextResponse.json(
        { error: 'Missing gpuId or userId' },
        { status: 400 }
      );
    }

    const order = await Order.findOne({
      userId,
      'gpus.gpuId': gpuId,
    })
      .sort({ createdAt: -1 }) // ✅ Get the latest
      .populate('gpus.gpuId')
      .populate('userId');

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const matchedGPU = order.gpus.find(
      (g) => g.gpuId && g.gpuId._id.toString() === gpuId
    );

    if (!matchedGPU) {
      return NextResponse.json(
        { error: 'GPU not found in order' },
        { status: 404 }
      );
    }

    const baseResponse = {
      orderId: order._id,
      userId: order.userId._id,
      customerName: order.userId.name,
      customerEmail: order.userId.email,
      gpuId: matchedGPU.gpuId._id,
      gpuName: matchedGPU.gpuId.name,
      computePower: matchedGPU.gpuId.computePower,
    };

    switch (order.status) {
      case 'pending':
        return NextResponse.json({
          ...baseResponse,
          status: 'pending',
          message: 'Your GPU rental request is pending approval.',
        });

      case 'approved':
        return NextResponse.json({
          ...baseResponse,
          status: 'approved',
          selectedOptions: matchedGPU.selectedOptions,
          approvedAt: order.approvedAt || order.updatedAt,
        });

      case 'completed':
      case 'rejected':
      case 'cancelled':
      default:
        return NextResponse.json({
          ...baseResponse,
          status: order.status,
          selectedOptions: matchedGPU.selectedOptions,
          approvedAt: order.approvedAt || order.updatedAt,
          message: `This GPU order has been marked as '${order.status}'.`,
        });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
