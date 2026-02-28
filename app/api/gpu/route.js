import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getUserFromToken } from '@/lib/auth';
import connectDB from '@/lib/db';
import GPU from '@/models/GPU';
import Order from '@/models/Order';
import TrainingLog from '@/models/TrainingLog';
import User from '@/models/User';
import LevelConfig from '@/models/LevelConfig';
import Transaction from '@/models/Transaction';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Buckets
const BUCKETS = ['deposit--reciept', 'gpu--image', 'project--card'];

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'super-admin' &&
        user.role !== 'merchant')
    ) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const body = await request.json();

    // Upload the image to S3
    let uploadedImageUrl = body.image; // fallback to existing if no upload
    if (body.image && body.image.startsWith('data:')) {
      const base64Data = Buffer.from(body.image.split(',')[1], 'base64');
      const contentType =
        body.image.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
      const fileExtension = contentType.split('/')[1];
      const fileName = `gpu-${Date.now()}.${fileExtension}`;

      const uploadParams = {
        Bucket: 'gpu-image', // Use the dedicated GPU image bucket
        Key: fileName,
        Body: base64Data,
        ContentType: contentType,
      };

      try {
        await s3Client.send(new PutObjectCommand(uploadParams));
        uploadedImageUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
      } catch (uploadError) {
        return new Response(
          JSON.stringify({ error: 'Failed to upload image to S3' }),
          { status: 500 }
        );
      }
    }

    const gpuData = {
      name: body.name,
      brand: body.brand,
      tier: body?.tier || '00:00',
      imageUrl: uploadedImageUrl,
      description: body.description,
      computePower: body.computePower,
      features: body.features || [],
      pricingOptions: (body.pricingOptions || []).map((opt) => ({
        duration: Number(opt.duration),
        price: Number(opt.price),
      })),
    };

    const gpu = await GPU.create(gpuData);

    return new Response(JSON.stringify(gpu), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function PATCH(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'super-admin' &&
        user.role !== 'merchant')
    ) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const body = await request.json();
    const {
      _id,
      name,
      brand,
      image,
      description,
      computePower,
      features,
      pricingOptions,
      tier,
    } = body;

    if (!_id) {
      return new Response(
        JSON.stringify({ error: 'GPU ID is required for editing' }),
        { status: 400 }
      );
    }

    const updatedGpu = await GPU.findByIdAndUpdate(
      _id,
      {
        name,
        brand,
        tier: tier,
        imageUrl: image,
        description,
        computePower,
        features: features || [],
        pricingOptions: (pricingOptions || []).map((opt) => ({
          duration: Number(opt.duration),
          price: Number(opt.price),
        })),
      },
      { new: true }
    );

    if (!updatedGpu) {
      return new Response(JSON.stringify({ error: 'GPU not found' }), {
        status: 404,
      });
    }

    return new Response(JSON.stringify(updatedGpu), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'super-admin' &&
        user.role !== 'merchant')
    ) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const { searchParams } = new URL(request.url);
    const gpuId = searchParams.get('id');

    if (!gpuId) {
      return new Response(JSON.stringify({ error: 'Missing GPU ID' }), {
        status: 400,
      });
    }

    const deletedGpu = await GPU.findByIdAndDelete(gpuId);

    if (!deletedGpu) {
      return new Response(JSON.stringify({ error: 'GPU not found' }), {
        status: 404,
      });
    }

    return new Response(
      JSON.stringify({ message: 'GPU deleted successfully' }),
      { status: 200 }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const user = await getUserFromToken(request);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const id = request.headers.get('gpu-id');
    if (id) {
      const gpu = await GPU.findById(id);
      if (!gpu) {
        return new Response(JSON.stringify({ error: 'GPU not found' }), {
          status: 404,
        });
      }
      return new Response(JSON.stringify(gpu), { status: 200 });
    }

    const consumedOrders = await Order.find({
      userId: user._id,
      status: 'completed',
    }).select('gpus.gpuId');

    const consumedGpuIds = consumedOrders.flatMap((order) =>
      order.gpus.map((g) => g.gpuId.toString())
    );

    const gpus = await GPU.find({
      _id: { $nin: consumedGpuIds },
    });

    const transactions = await Transaction.find({ user: user._id });

    const walletBalance = transactions.reduce((acc, tx) => {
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

    if (user.role !== 'admin' && user.role !== 'super-admin') {
      const userDoc = await User.findById(user._id);
      const userLevel = userDoc?.level;

      const levelConfig = await LevelConfig.findOne({ level: userLevel });
      const requiredTrainings = levelConfig?.requiredTrainings || 5;

      const completedTrainings = await TrainingLog.countDocuments({
        userId: user._id,
      });

      return new Response(
        JSON.stringify({
          // gpus: enrichedGpus,
          gpus,
          walletBalance,
          trainingStats: {
            level: userLevel,
            requiredTrainings,
            completedTrainings,
          },
        }),
        { status: 200 }
      );
    }

    const allGpus = await GPU.find();
    return new Response(JSON.stringify({ gpus: allGpus }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
