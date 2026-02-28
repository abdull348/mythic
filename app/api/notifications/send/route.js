import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';

import Notification from '@/models/Notification';

export async function POST(req) {
  await connectDB();

  const { userId, senderId, message } = await req.json();

  if (!userId || !senderId || !message) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const notification = await Notification.create({
    userId,
    senderId,
    message,
  });

  return NextResponse.json({ success: true, notification }, { status: 201 });
}
