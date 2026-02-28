import connectDB from '@/lib/db';
import JoinProject from '@/models/JoinProject';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    const adminUser = await getUserFromToken(request);

    if (
      !adminUser ||
      (adminUser.role !== 'admin' && adminUser.role !== 'super-admin')
    ) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const { joinProjectId, extensionIndex, amountUSD, adminNotes } =
      await request.json();

    if (
      !joinProjectId ||
      extensionIndex === undefined ||
      amountUSD === undefined
    ) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }

    const joinProject = await JoinProject.findById(joinProjectId);
    if (!joinProject || !joinProject.timeExtensions?.[extensionIndex]) {
      return new Response(
        JSON.stringify({ error: 'Time extension not found' }),
        { status: 404 }
      );
    }

    const extension = joinProject.timeExtensions[extensionIndex];
    const userId = joinProject.userId;

    extension.status = 'approved';
    extension.respondedAt = new Date();
    extension.amountUSD = amountUSD;
    if (adminNotes) extension.adminNotes = adminNotes;

    await joinProject.save();

    if (extension.type === 'increase') {
      await Transaction.create({
        user: userId,
        transactionType: 'purchase',
        forwardAddress: '4747JHKF8765',
        status: 'completed',
        purchase: amountUSD,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else if (extension.type === 'decrease') {
      console.log('💵 Creating deposit transaction...');
    } else if (extension.type === 'decrease') {
      const targetUser = await User.findById(userId);
      if (!targetUser || !targetUser.referralCode) {
        return new Response(
          JSON.stringify({ error: 'User referral code not found' }),
          { status: 404 }
        );
      }

      const merchant = await User.findOne({
        invitationCode: targetUser.referralCode,
      });
      await Transaction.create({
        user: userId,
        transactionType: 'deposit',
        forwardAddress: null,
        deposit: {
          network: 'TRC20',
          depositAddress: merchant.trcAddress || '3222',
          amount: amountUSD,
        },
        status: 'completed',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return new Response(JSON.stringify(extension), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
