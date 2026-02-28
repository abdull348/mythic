import connectDB from '@/lib/db';
import User from '@/models/User';
import { sendOtpEmail, generateOtp } from '@/lib/utils';

// POST /api/auth/forgot-password
export async function POST(req) {
  try {
    await connectDB();
    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return Response.json(
        { message: 'Invalid email address' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return Response.json(
        { message: 'Email not found. Please register first.' },
        { status: 404 }
      );
    }

    const otp = generateOtp();
    const otpExpiry = Date.now() + 5 * 60 * 1000; // 5 minutes

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    await sendOtpEmail(normalizedEmail, otp, 'forgot-password');

    return Response.json(
      { message: 'OTP sent successfully to your email.' },
      { status: 200 }
    );
  } catch (error) {
    return Response.json({ message: 'Internal server error' }, { status: 500 });
  }
}
