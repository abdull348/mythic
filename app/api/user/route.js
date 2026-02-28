import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import TrainingAttempt from '@/models/TrainingAttempt';
import { getUserFromToken } from '@/lib/auth';
import JoinProject from '@/models/JoinProject';
import Order from '@/models/Order';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const user = await User.findById(id).select(
        '-password -withdrawPassword'
      );
      if (!user) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      let merchant = null;
      let admin = null;
      if (user.referralCode) {
        merchant = await User.findOne({
          invitationCode: { $regex: new RegExp(`^${user.referralCode}$`, 'i') },
        }).select('name email trcAddress ercAddress referralCode');

        if (merchant?.referralCode) {
          admin = await User.findOne({
            invitationCode: {
              $regex: new RegExp(`^${merchant.referralCode}$`, 'i'),
            },
            role: 'admin',
          }).select('name');
        }
      } else {
        console.log('❌ User has no referralCode');
      }

      const transactions = await Transaction.find({ user: user._id });
      let withdrawalBalance = transactions
        .filter((tx) => tx.transactionType === 'withdrawal' && tx.withdrawal)
        .reduce((sum, tx) => sum + (tx.withdrawal.amount || 0), 0);

      let walletBalance = transactions.reduce((acc, tx) => {
        if (tx.status !== 'completed') return acc;
        if (tx.transactionType === 'deposit' && tx.deposit) {
          return acc + (tx.deposit.amount || 0);
        }
        if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
          return acc - (tx.withdrawal.amount || 0);
        }
        if (tx.transactionType === 'reward') {
          return acc + (tx.reward || 0);
        }
        if (tx.transactionType === 'purchase') {
          return acc - (tx.purchase || 0);
        }
        if (tx.transactionType === 'account_setup_reward') {
          return acc + (tx.reward || 0);
        }

        return acc;
      }, 0);

      const approvedAttempts = await TrainingAttempt.find({
        userId: user._id,
        rewardStatus: 'approved',
      });

      const totalAssessmentReward = approvedAttempts.reduce(
        (sum, attempt) => sum + (attempt.reward || 0),
        0
      );

      walletBalance += totalAssessmentReward;

      return NextResponse.json({
        ...user.toObject(),
        merchantName: merchant?.name || null,
        merchant: merchant || null,
        merchantEmail: merchant?.email || null,
        adminName: admin?.name || null,
        walletBalance,
        withdrawalBalance,
      });
    }

    const currentUser = await getUserFromToken(request);
    if (!currentUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    let users = [];

    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');
    const shouldPaginate = pageParam !== null || limitParam !== null;

    const page = parseInt(pageParam || '1', 10);
    const limit = parseInt(limitParam || '10', 10);
    const skip = (page - 1) * limit;

    let filter = {};
    let isListMode = false;
    let totalItems = 0;
    let totalPages = 0;

    if (currentUser.role === 'super-admin') {
      isListMode = true;
      filter = { _id: { $ne: currentUser._id } };
    } else if (currentUser.role === 'admin') {
      isListMode = true;
      const merchants = await User.find({
        referralCode: currentUser.invitationCode,
        role: 'merchant',
      }).select('invitationCode');

      const merchantCodes = merchants.map((m) => m.invitationCode);
      filter = { referralCode: { $in: merchantCodes } };
    } else if (currentUser.role === 'merchant') {
      isListMode = true;
      filter = {
        referralCode: currentUser.invitationCode,
        _id: { $ne: currentUser._id },
      };
    } else if (currentUser.role === 'user') {
      const user = await User.findById(currentUser._id).select(
        '-password -withdrawPassword'
      );
      if (!user) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      let merchant = null;
      let admin = null;
      if (user.referralCode) {
        merchant = await User.findOne({
          invitationCode: { $regex: new RegExp(`^${user.referralCode}$`, 'i') },
        }).select('name email referralCode');

        if (merchant?.referralCode) {
          admin = await User.findOne({
            invitationCode: {
              $regex: new RegExp(`^${merchant.referralCode}$`, 'i'),
            },
            role: 'admin',
          }).select('name');
        }
      } else {
        console.log('❌ User has no referralCode');
      }

      const transactions = await Transaction.find({ user: user._id });
      let withdrawalBalance = transactions
        .filter((tx) => tx.transactionType === 'withdrawal' && tx.withdrawal)
        .reduce((sum, tx) => sum + (tx.withdrawal.amount || 0), 0);

      let walletBalance = transactions.reduce((acc, tx) => {
        if (tx.status !== 'completed') return acc;
        if (tx.transactionType === 'deposit' && tx.deposit) {
          return acc + (tx.deposit.amount || 0);
        }
        if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
          return acc - (tx.withdrawal.amount || 0);
        }
        if (tx.transactionType === 'reward') {
          return acc + (tx.reward || 0);
        }
        if (tx.transactionType === 'purchase') {
          return acc - (tx.purchase || 0);
        }
        if (tx.transactionType === 'account_setup_reward') {
          return acc + (tx.reward || 0);
        }
        return acc;
      }, 0);

      const approvedAttempts = await TrainingAttempt.find({
        userId: user._id,
        rewardStatus: 'approved',
      });

      const totalAssessmentReward = approvedAttempts.reduce(
        (sum, attempt) => sum + (attempt.reward || 0),
        0
      );

      walletBalance += totalAssessmentReward;

      return NextResponse.json({
        ...user.toObject(),
        merchantName: merchant?.name || null,
        merchantEmail: merchant?.email || null,
        adminName: admin?.name || null,
        walletBalance,
        withdrawalBalance,
      });
    } else {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    let query = User.find(filter)
      .select('-password -withdrawPassword')
      .sort({ createdAt: -1 });

    if (shouldPaginate) {
      totalItems = await User.countDocuments(filter);
      totalPages = Math.ceil(totalItems / limit);
      query = query.skip(skip).limit(limit);
    }
    users = await query;

    const referralCodes = users.map((u) => u.referralCode).filter(Boolean);
    const uniqueCodes = [
      ...new Set(referralCodes.map((code) => code?.toLowerCase())),
    ];

    const merchants = await User.find({
      invitationCode: { $in: uniqueCodes },
    }).select('name email invitationCode referralCode');

    const merchantMap = {};
    for (const m of merchants) {
      merchantMap[m.invitationCode.toLowerCase()] = {
        name: m.name,
        email: m.email,
        referralCode: m.referralCode,
      };
    }

    const usersWithMerchant = await Promise.all(
      users.map(async (user) => {
        const key = user.referralCode?.toLowerCase();
        const merchant = key ? merchantMap[key] : null;

        let admin = null;
        if (merchant?.referralCode) {
          admin = await User.findOne({
            invitationCode: {
              $regex: new RegExp(`^${merchant.referralCode}$`, 'i'),
            },
            role: 'admin',
          }).select('name');
        }

        const transactions = await Transaction.find({ user: user._id });
        let withdrawalBalance = transactions
          .filter((tx) => tx.transactionType === 'withdrawal' && tx.withdrawal)
          .reduce((sum, tx) => sum + (tx.withdrawal.amount || 0), 0);

        let walletBalance = transactions.reduce((acc, tx) => {
          if (tx.status !== 'completed') return acc;
          if (tx.transactionType === 'deposit' && tx.deposit) {
            return acc + (tx.deposit.amount || 0);
          }
          if (tx.transactionType === 'withdrawal' && tx.withdrawal) {
            return acc - (tx.withdrawal.amount || 0);
          }
          if (tx.transactionType === 'reward') {
            return acc + (tx.reward || 0);
          }
          if (tx.transactionType === 'purchase') {
            return acc - (tx.purchase || 0);
          }
          if (tx.transactionType === 'account_setup_reward') {
            return acc + (tx.reward || 0);
          }
          return acc;
        }, 0);

        const approvedAttempts = await TrainingAttempt.find({
          userId: user._id,
          rewardStatus: 'approved',
        });

        const totalAssessmentReward = approvedAttempts.reduce(
          (sum, attempt) => sum + (attempt.reward || 0),
          0
        );

        walletBalance += totalAssessmentReward;

        const approvedProjectCount = await JoinProject.countDocuments({
          userId: user._id,
          status: 'approved',
        });
        const gpuOrder = await Order.aggregate([
          { $match: { userId: user._id } },
          { $unwind: '$gpus' },
          {
            $group: {
              _id: null,
              total: { $sum: '$gpus.selectedOptions.quantity' },
            },
          },
        ]);

        const resultUser = {
          ...user.toObject(),
          merchantName: merchant?.name || null,
          merchantEmail: merchant?.email || null,
          adminName: admin?.name || null,
          walletBalance,
          withdrawalBalance,
          approvedProjectCount,
          gpuCount: gpuOrder[0]?.total || 0,
        };

        return resultUser;
      })
    );

    if (shouldPaginate) {
      return NextResponse.json(
        {
          data: usersWithMerchant,
          pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(usersWithMerchant, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { message: 'User ID is required' },
        { status: 400 }
      );
    }

    const data = await request.json();
    const updateFields = {};

    if (data.password) {
      updateFields.password = await bcrypt.hash(data.password, 10);
    }

    if (data.withdrawPassword) {
      updateFields.withdrawPassword = data.withdrawPassword;
    }

    Object.keys(data).forEach((key) => {
      if (key !== 'password' && key !== 'withdrawPassword') {
        updateFields[key] = data[key];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
    }).select('-password');

    if (!updatedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'User updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();

    const currentUser = await getUserFromToken(request);
    if (
      !currentUser ||
      !['super-admin', 'admin', 'merchant'].includes(currentUser.role)
    ) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { message: 'User ID is required' },
        { status: 400 }
      );
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
