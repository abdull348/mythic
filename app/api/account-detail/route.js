import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { paginateAggregation } from '@/lib/pagination';
import AccountDetail from '@/models/AccountDetail';
import User from '@/models/User';
import connectDB from '@/lib/db';

export async function POST(req) {
  await connectDB();

  try {
    const body = await req.json();
    const { userId, methodType, walletAddress, bankTransferDetails } = body;

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    let accountDetail = await AccountDetail.findOne({ user: userId });

    const newMethod = { methodType };

    if (methodType === 'cryptocurrency') {
      newMethod.walletAddress = walletAddress;
    } else if (methodType === 'bankTransfer') {
      newMethod.bankTransferDetails = bankTransferDetails;
    }

    if (accountDetail) {
      const methods = accountDetail.methods || [];

      const alreadyExists = methods.some(
        (method) =>
          method.methodType === methodType &&
          ((methodType === 'cryptocurrency' &&
            method.walletAddress === walletAddress) ||
            (methodType === 'bankTransfer' &&
              method.bankTransferDetails?.IBAN === bankTransferDetails?.IBAN))
      );

      if (alreadyExists) {
        return NextResponse.json(
          { message: 'This account detail already exists' },
          { status: 400 }
        );
      }

      accountDetail.methods = methods;
      accountDetail.methods.push(newMethod);
      await accountDetail.save();
    } else {
      accountDetail = await AccountDetail.create({
        user: userId,
        methods: [newMethod],
      });

      user.accountDetailId = accountDetail._id;
      await user.save();
    }

    return NextResponse.json(
      { message: 'Account detail added successfully', accountDetail },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  await connectDB();

  try {
    const user = await getUserFromToken(request);

    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    let filter = {};

    if (user.role === 'user') {
      filter = { user: user._id };
    } else if (user.role === 'merchant') {
      const users = await User.find({
        referralCode: user.invitationCode,
        role: 'user',
      }).select('_id');

      const userIds = users.map((u) => u._id);
      filter = { user: { $in: userIds } };
    } else if (user.role === 'admin') {
      const merchants = await User.find({
        referralCode: user.invitationCode,
        role: 'merchant',
      }).select('invitationCode');

      const merchantInvitationCodes = merchants.map((m) => m.invitationCode);

      const users = await User.find({
        referralCode: { $in: merchantInvitationCodes },
        role: 'user',
      }).select('_id');

      const userIds = users.map((u) => u._id);
      filter = { user: { $in: userIds } };
    } else if (user.role === 'super-admin') {
      filter = {};
    }

    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');
    const searchTerm = searchParams.get('search')?.trim();
    const shouldPaginate = pageParam !== null || limitParam !== null;

    const basePipeline = [
      { $match: filter },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $unwind: '$methods' },
      {
        $addFields: {
          gatewayId: {
            $concat: [
              { $toString: '$_id' },
              '-',
              { $toString: '$methods._id' },
            ],
          },
          gatewayName: {
            $concat: ['$methods.methodType', ' Gateway'],
          },
          merchantName: {
            $ifNull: ['$user.name', '$user.email'],
          },
          methodLabel: {
            $switch: {
              branches: [
                {
                  case: { $eq: ['$methods.methodType', 'cryptocurrency'] },
                  then: 'Crypto',
                },
                {
                  case: {
                    $eq: ['$methods.bankTransferDetails.bankType', 'revolut'],
                  },
                  then: 'Revolut',
                },
              ],
              default: 'Local Banking',
            },
          },
          requestedAt: {
            $ifNull: [
              '$methods.createdAt',
              {
                $cond: [
                  {
                    $and: [
                      { $ne: ['$methods._id', null] },
                      { $ne: [{ $type: '$methods._id' }, 'missing'] },
                    ],
                  },
                  { $toDate: '$methods._id' },
                  '$updatedAt',
                ],
              },
            ],
          },
        },
      },
    ];

    if (searchTerm) {
      basePipeline.push({
        $match: {
          $or: [
            { gatewayId: { $regex: searchTerm, $options: 'i' } },
            { gatewayName: { $regex: searchTerm, $options: 'i' } },
            { merchantName: { $regex: searchTerm, $options: 'i' } },
            { methodLabel: { $regex: searchTerm, $options: 'i' } },
          ],
        },
      });
    }

    basePipeline.push({ $sort: { requestedAt: -1 } });

    const projectStage = {
      $project: {
        _id: 0,
        id: '$gatewayId',
        name: '$gatewayName',
        merchant: '$merchantName',
        method: '$methodLabel',
        status: { $ifNull: ['$methods.status', 'Pending'] },
        details: {
          $cond: [
            { $eq: ['$methods.methodType', 'cryptocurrency'] },
            {
              walletAddress: { $ifNull: ['$methods.walletAddress', ''] },
              network: { $ifNull: ['$methods.network', ''] },
            },
            {
              bankType: {
                $ifNull: ['$methods.bankTransferDetails.bankType', ''],
              },
              accountHolderName: {
                $ifNull: ['$methods.bankTransferDetails.accountHolderName', ''],
              },
              IBAN: {
                $ifNull: ['$methods.bankTransferDetails.IBAN', ''],
              },
              bankName: {
                $ifNull: ['$methods.bankTransferDetails.bankName', ''],
              },
              bankAddress: {
                $ifNull: ['$methods.bankTransferDetails.bankAddress', ''],
              },
              swiftBicCode: {
                $ifNull: ['$methods.bankTransferDetails.swiftBicCode', ''],
              },
            },
          ],
        },
        date: '$requestedAt',
        requestedAt: '$requestedAt',
      },
    };

    if (shouldPaginate) {
      const result = await paginateAggregation(AccountDetail, basePipeline, {
        page: pageParam || 1,
        limit: limitParam || 25,
        projectStage,
      });

      return NextResponse.json(result, { status: 200 });
    }

    const gateways = await AccountDetail.aggregate([
      ...basePipeline,
      projectStage,
    ]);

    return NextResponse.json(gateways, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  await connectDB();

  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ message: 'Missing id' }, { status: 400 });
    }

    const [accountId, methodId] = id.split('-');

    if (!accountId || !methodId) {
      return NextResponse.json(
        { message: 'Invalid id format' },
        { status: 400 }
      );
    }

    const accountDetail = await AccountDetail.findById(accountId);

    if (!accountDetail) {
      return NextResponse.json(
        { message: 'Account detail not found' },
        { status: 404 }
      );
    }

    const originalLength = accountDetail.methods.length;

    accountDetail.methods = accountDetail.methods.filter(
      (method) => method._id.toString() !== methodId
    );

    if (accountDetail.methods.length === originalLength) {
      return NextResponse.json(
        { message: 'Method not found' },
        { status: 404 }
      );
    }

    await accountDetail.save();

    return NextResponse.json(
      { message: 'Method removed successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  await connectDB();

  try {
    const { id, action } = await req.json();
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

    if (action !== 'Approved' && action !== 'Declined') {
      return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
    }

    method.status = action;
    await account.save();

    return NextResponse.json(
      { message: `Payment method ${action.toLowerCase()} successfully.` },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
