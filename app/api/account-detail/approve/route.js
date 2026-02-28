import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AccountDetail from '@/models/AccountDetail';
import Transaction from '@/models/Transaction';

export async function PATCH(req) {
  await connectDB();

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ message: 'ID is required' }, { status: 400 });
    }

    const [accountId, methodId] = id.split('-');
    const account = await AccountDetail.findById(accountId);
    if (!account) {
      return NextResponse.json(
        { message: 'Account not found' },
        { status: 404 }
      );
    }

    const method = account.methods.id(methodId);
    if (!method) {
      return NextResponse.json(
        { message: 'Payment method not found' },
        { status: 404 }
      );
    }

    method.status = 'approved';
    await account.save();

    const existingReward = await Transaction.findOne({
      user: account.user,
      transactionType: 'account_setup_reward',
    });

    if (!existingReward) {
      await Transaction.create({
        user: account.user,
        transactionType: 'account_setup_reward',
        deposit: {
          network: 'ERC20',
          depositAddress: '',
          amount: 4,
        },
        reward: 4,
        status: 'completed',
      });

      return NextResponse.json(
        { message: 'Payment method approved and reward granted.' },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        {
          message:
            'Payment method approved. Reward already granted previously.',
        },
        { status: 200 }
      );
    }
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
