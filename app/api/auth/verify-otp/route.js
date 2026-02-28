import connectDB from '@/lib/db';
import User from '@/models/User';

// POST /api/auth/verify-otp
export async function POST(req) {
  await connectDB();
  const { email, otp } = await req.json();

  const user = await User.findOne({ email });

  if (!user || user.otp !== otp || Date.now() > user.otpExpiry) {
    return Response.json({ error: 'Invalid or expired OTP' }, { status: 400 });
  }

  // ✅ If OTP is valid, set otpVerified: true
  user.otpVerified = true;
  await user.save();

  return Response.json({ message: 'OTP verified successfully' });
}
