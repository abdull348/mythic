import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';

export async function POST(req) {
  await connectDB();
  const user = await getUserFromToken(req);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { type, message, context } = await req.json();

    const notification = await Notification.create({
      receiverType: 'admin',
      sender: user._id,
      message,
      type,
      context,
      priority: 'normal',
    });

    return NextResponse.json({ success: true, notification }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function GET(req) {
  await connectDB();
  const user = await getUserFromToken(req);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  let filter = { isSeen: false };

  if (user.role === 'super-admin') {
    filter = { isSeen: false };
  } else if (user.role === 'admin') {
    filter = {
      isSeen: false,
      $or: [{ receiverType: 'admin' }, { receiverType: 'all' }],
    };
  } else {
    filter = {
      isSeen: false,
      $or: [{ receiver: user._id }, { receiverType: user.role }],
    };
  }

  const notifications = await Notification.find(filter).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, notifications }, { status: 200 });
}
