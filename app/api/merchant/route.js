import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    const {
      id,
      name,
      email,
      password,
      confirmPassword,
      ercAddress,
      trcAddress,
      referralCode,
    } = await request.json();

    if (
      !id ||
      !name ||
      !email ||
      !password ||
      !confirmPassword ||
      !referralCode
    ) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: 'Passwords do not match' },
        { status: 400 }
      );
    }

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid or expired invitation link' },
        { status: 404 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedWithdrawPassword = await bcrypt.hash(password, 10);

    user.name = name;
    user.email = email.toLowerCase();
    user.password = hashedPassword;
    user.withdrawPassword = hashedWithdrawPassword;
    user.gender = 'male';
    user.otpVerified = true;
    user.referralCode = referralCode;
    user.accountDetailId = undefined;

    await user.save();

    return NextResponse.json(
      { message: 'Signup completed successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);

    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json(
        { message: 'Forbidden: Admins only' },
        { status: 403 }
      );
    }

    const merchants = await User.find({ role: 'merchant' }).select(
      '-password -withdrawPassword'
    );

    return NextResponse.json({ merchants }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
