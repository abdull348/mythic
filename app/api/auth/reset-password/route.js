import connectDB from '@/lib/db';
import User from '@/models/User';
import { hashPassword } from '@/lib/utils';

// POST /api/auth/reset-password
export async function POST(req) {
  await connectDB();
  const { email, newPassword } = await req.json();

  const user = await User.findOne({ email });

  if (!user) {
    return Response.json({ error: 'User not found' }, { status: 404 });
  }

  if (!user.otpVerified) {
    return Response.json(
      { error: 'OTP not verified. Please verify OTP first.' },
      { status: 400 }
    );
  }

  user.password = await hashPassword(newPassword);
  user.otp = null;
  user.otpExpiry = null;
  user.otpVerified = false; // ✅ Reset after successful password change
  await user.save();

  return Response.json({ message: 'Password reset successfully' });
}
