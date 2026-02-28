import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import ExchangeRequest from '@/models/ExchangeRequest';

export async function PUT(req) {
  try {
    await connectDB();

    const adminUser = await getUserFromToken(req);

    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ✅ Only admin, super-admin, or merchant can decline
    if (!['admin', 'super-admin', 'merchant'].includes(adminUser.role)) {
      return NextResponse.json(
        { error: 'You are not authorized to decline exchange requests' },
        { status: 403 }
      );
    }

    const { exchangeId } = await req.json();

    if (!exchangeId) {
      return NextResponse.json(
        { error: 'Exchange request ID is required' },
        { status: 400 }
      );
    }

    // ✅ Ensure valid ObjectId
    const exchangeObjectId = new mongoose.Types.ObjectId(exchangeId);

    // ✅ Find exchange request
    const exchange = await ExchangeRequest.findById(exchangeObjectId);

    if (!exchange) {
      return NextResponse.json(
        { error: 'Exchange request not found' },
        { status: 404 }
      );
    }

    // ✅ Prevent re-decline
    if (exchange.status === 'rejected') {
      return NextResponse.json(
        { error: 'This exchange request is already declined' },
        { status: 400 }
      );
    }

    // ✅ Prevent decline of already approved ones
    if (exchange.status === 'approved') {
      return NextResponse.json(
        { error: 'Approved requests cannot be declined' },
        { status: 400 }
      );
    }

    // ✅ Update status to rejected
    exchange.status = 'rejected';
    exchange.approvedBy = adminUser._id;
    await exchange.save();

    return NextResponse.json(
      {
        message: 'Exchange request declined successfully',
        declinedBy: {
          id: adminUser._id,
          name: adminUser.name,
          role: adminUser.role,
        },
        exchange,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
