// /api/auth/signup.js

import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { generateOtp, sendOtpEmail, hashPassword } from '@/lib/utils'; // Your utils

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();
    const {
      name,
      email,
      password,
      withdrawPassword,
      gender,
      invitationCode,
      level,
    } = body;

    // Validate required fields
    if (
      !name ||
      !email ||
      !password ||
      !withdrawPassword ||
      !gender ||
      !invitationCode
    ) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      );
    }

    // Validate invitation code
    const inviter = await User.findOne({ invitationCode: invitationCode });

    if (!inviter) {
      return NextResponse.json(
        { message: 'Invalid invitation code' },
        { status: 400 }
      );
    }

    if (inviter.role !== 'merchant') {
      return NextResponse.json(
        { message: 'Only admin can invite users' },
        { status: 403 }
      );
    }

    // Hash passwords
    const hashedPassword = await hashPassword(password);
    // const hashedWithdrawPassword = await hashPassword(withdrawPassword);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      withdrawPassword: withdrawPassword,
      gender,
      referralCode: invitationCode,
      level,
    });

    await newUser.save();

    // Generate OTP
    const otp = generateOtp();
    const otpExpiry = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Update user with OTP and expiry
    await User.findOneAndUpdate({ email }, { otp, otpExpiry });

    // Send OTP to user email
    await sendOtpEmail(email, otp, 'sign-up');

    return NextResponse.json(
      { message: 'User registered successfully. OTP sent to email.', email },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
