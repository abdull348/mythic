import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import LevelConfig from '@/models/LevelConfig';
import { NextResponse } from 'next/server';

export async function GET() {
  await connectDB();
  const configs = await LevelConfig.find();
  return NextResponse.json(configs);
}

export async function POST(req) {
  await connectDB();
  const user = await getUserFromToken(req);
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const data = await req.json();
  const config = await LevelConfig.create(data);
  return NextResponse.json(config);
}

export async function PATCH(req) {
  await connectDB();
  const user = await getUserFromToken(req);
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { level, ...updates } = await req.json();
  const config = await LevelConfig.findOneAndUpdate({ level }, updates, { new: true });

  if (!config) {
    return NextResponse.json({ error: 'Level config not found' }, { status: 404 });
  }

  return NextResponse.json(config);
}

export async function DELETE(req) {
  await connectDB();
  const user = await getUserFromToken(req);
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { level } = await req.json();
  const result = await LevelConfig.findOneAndDelete({ level });

  if (!result) {
    return NextResponse.json({ error: 'Level config not found' }, { status: 404 });
  }

  return NextResponse.json({ message: `Deleted config for level: ${level}` });
}
