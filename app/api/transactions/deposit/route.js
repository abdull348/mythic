import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Transaction from '@/models/Transaction';
import Notification from '@/models/Notification';
import { getUserFromToken } from '@/lib/auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import s3Client from '@/app/utils/s3Client';

export async function POST(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);

    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { network, depositAddress, amount, forwardAddress, image } =
      await request.json();

    const depositTransaction = await Transaction.create({
      user: user._id,
      transactionType: 'deposit',
      forwardAddress: forwardAddress || null,
      deposit: {
        network,
        depositAddress,
        amount,
      },
      status: 'pending',
    });

    let uploadedImageUrl = null;

    if (image && image.startsWith('data:')) {
      try {
        const base64Data = Buffer.from(image.split(',')[1], 'base64');
        const contentType =
          image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
        const fileExtension = contentType.split('/')[1];

        const dateStr = new Date().toISOString().split('T')[0];
        const sanitizedEmail = user.email.replace(/[^a-zA-Z0-9]/g, '_');

        const fileName = `deposit--receipt_${depositTransaction._id}_${dateStr}_${network}_${sanitizedEmail}.${fileExtension}`;

        const uploadParams = {
          Bucket: 'deposit--reciept',
          Key: fileName,
          Body: base64Data,
          ContentType: contentType,
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        uploadedImageUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        depositTransaction.receiptImageUrl = uploadedImageUrl;
        await depositTransaction.save();
      } catch (uploadError) {
        return NextResponse.json(
          { message: 'Failed to upload image' },
          { status: 500 }
        );
      }
    } else {
      console.log('ℹ️ No image provided, skipping S3 upload');
    }

    try {
      const notification = await Notification.create({
        receiverType: 'admin',
        sender: user._id,
        type: 'deposit',
        priority: 'high',
        message: `User ${user.name} requested a deposit of ${amount} ${network}.`,
        context: {
          depositId: depositTransaction._id,
          amount,
          network,
        },
      });
    } catch (notifyError) {
      console.error('❌ Failed to create notification:', notifyError);
    }

    return NextResponse.json(depositTransaction, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server Error' }, { status: 500 });
  }
}
