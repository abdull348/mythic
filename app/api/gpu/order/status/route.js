import connectDB from '@/lib/db';
import Order from '@/models/Order';
import { getUserFromToken } from '@/lib/auth';

export async function PATCH(req) {
  await connectDB();
  const user = await getUserFromToken(req);

  const allowedRoles = ['admin', 'super-admin', 'merchant', 'user'];
  if (!user || !allowedRoles.includes(user.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const gpuId = searchParams.get('gpuId');
  const userId = searchParams.get('userId');
  const status = searchParams.get('status');

  if (!gpuId || !userId || !status) {
    return Response.json(
      { error: 'Missing gpuId, userId, or status' },
      { status: 400 }
    );
  }

  try {
    const latestOrder = await Order.findOne({
      userId,
      'gpus.gpuId': gpuId,
    }).sort({ createdAt: -1 });

    if (!latestOrder) {
      return Response.json({ error: 'Order not found' }, { status: 404 });
    }

    const isTargetGPU = (gpu) => gpu.gpuId.toString() === gpuId;
    const now = new Date();

    if (status === 'completed') {
      latestOrder.status = 'completed';
      latestOrder.completedAt = now;
    } else if (status === 'approved') {
      latestOrder.status = 'approved';
      latestOrder.approvedAt = now;

      latestOrder.gpus.forEach((orderedGpu) => {
        if (isTargetGPU(orderedGpu)) {
          orderedGpu.selectedOptions.forEach((option) => {
            option.startTime = now;
            option.endTime = new Date(
              now.getTime() + option.duration * option.quantity * 60 * 60 * 1000
            );
          });
        }
      });
    } else if (status === 'rejected' || status === 'declined') {
      latestOrder.status = 'rejected';
      latestOrder.rejectedAt = now;
    } else {
      return Response.json({ error: 'Invalid status value' }, { status: 400 });
    }

    await latestOrder.save();

    return Response.json({
      message: `Order status updated to '${status}'`,
      approvedAt: latestOrder.approvedAt,
      rejectedAt: latestOrder.rejectedAt,
      completedAt: latestOrder.completedAt,
      status: latestOrder.status,
    });
  } catch (error) {
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}
