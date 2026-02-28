// app/api/notifications/mark-seen/route.js

import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Notification from '@/models/Notification';

export async function POST(req) {
  await connectDB();

  const { notificationId } = await req.json();

  if (!notificationId) {
    return NextResponse.json({ error: 'Missing notificationId' }, { status: 400 });
  }

  const updated = await Notification.findByIdAndUpdate(notificationId, { isSeen: true }, { new: true });

  return NextResponse.json({ success: true, notification: updated }, { status: 200 });
}
