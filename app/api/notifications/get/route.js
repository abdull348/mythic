import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';

export async function GET(req) {
  await connectDB();

  const user = await getUserFromToken(req);

  if (!user || !user._id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const notifications = await Notification.find({ userId: user._id }).sort({ timestamp: -1 });

  return NextResponse.json({ success: true, notifications }, { status: 200 });
}
