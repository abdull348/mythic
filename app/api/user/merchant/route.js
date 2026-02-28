import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';

export async function GET(request) {
  try {
    await connectDB();

    const currentUser = await getUserFromToken(request);
    if (!currentUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const role = currentUser.role;
    const isSuper = role === 'super-admin';
    const isAdmin = role === 'admin';

    let merchants = [];

    if (isSuper) {
      merchants = await User.find({ role: 'merchant' })
        .select('-password -withdrawPassword')
        .lean();
    } else if (isAdmin) {
      merchants = await User.find({
        role: 'merchant',
        referralCode: currentUser.invitationCode,
      })
        .select('-password -withdrawPassword')
        .lean();
    } else {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const merchantsWithUserCounts = await Promise.all(
      merchants.map(async (merchant) => {
        const userCount = await User.countDocuments({
          referralCode: merchant.invitationCode,
          role: 'user',
        });

        return {
          ...merchant,
          userCount,
        };
      })
    );

    return NextResponse.json(
      { merchants: merchantsWithUserCounts },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
