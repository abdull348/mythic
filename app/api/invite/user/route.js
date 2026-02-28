import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import crypto from 'crypto';
import { getUserFromToken } from '@/lib/auth';
import { sendMerchantInviteEmail } from '@/lib/utils';

export async function POST(request) {
  try {
    await connectDB();
    const invitationCode = crypto.randomBytes(12).toString('hex');
    const currentUser = await getUserFromToken(request);
    if (!currentUser || !['admin', 'super-admin'].includes(currentUser.role)) {
      return NextResponse.json(
        { message: 'Unauthorized', user: currentUser },
        { status: 401 }
      );
    }

    const { email, role } = await request.json();
    if (!email) {
      return NextResponse.json(
        { message: 'Email is required' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: 'Email already invited or registered' },
        { status: 409 }
      );
    }

    const newUser = await User.create({
      name: 'name',
      email,
      password: 'Dummy@123',
      withdrawPassword: 'Dummy@123',
      gender: 'male',
      role,
      invitationCode,
      referralCode: currentUser?.invitationCode,
    });

    const signupLink = `https://mythicgpu.tech/dashboard/register?id=${newUser._id}`;
    await sendMerchantInviteEmail(email, signupLink);

    return NextResponse.json({ message: 'Invitation sent successfully' });
  } catch (error) {
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
