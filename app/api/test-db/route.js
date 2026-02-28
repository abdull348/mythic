import dbConnect from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ message: '✅ DB Connected' }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: '❌ DB Connection Failed', details: err.message }, { status: 500 });
  }
}
