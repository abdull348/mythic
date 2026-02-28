import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';

export async function PATCH(req) {
  await connectDB();
  const user = await getUserFromToken(req);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'Notification ID is required' },
      { status: 400 }
    );
  }

  try {
    const notification = await Notification.findById(id);

    if (!notification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    if (
      notification.receiver &&
      notification.receiver.toString() !== user._id.toString() &&
      !(user.role === 'admin' && notification.receiverType === 'admin')
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    notification.isSeen = true;
    notification.seenAt = new Date();
    await notification.save();

    return NextResponse.json({ success: true, notification }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
