import { NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import TrainingQuestion from '@/models/TrainingQuestion';
import connectDB from '@/lib/db';
import User from '@/models/User';

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function uploadToS3(file, type = 'image') {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const extension = file.name.split('.').pop();
  const fileName = `${type}-${Date.now()}.${extension}`;
  const folder = type === 'video' ? 'videos' : 'images';

  const uploadParams = {
    Bucket: 'question--image',
    Key: `${folder}/${fileName}`,
    Body: buffer,
    ContentType: file.type || 'application/octet-stream',
  };

  await s3Client.send(new PutObjectCommand(uploadParams));
  return `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploadParams.Key}`;
}

export async function POST(req) {
  await connectDB();
  const user = await getUserFromToken(req);

  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const text = formData.get('text');
    const category = formData.get('category');
    const image = formData.get('image');
    const video = formData.get('video');

    let imageUrl = null;
    let videoUrl = null;

    if (image && typeof image === 'object') {
      imageUrl = await uploadToS3(image, 'image');
    }

    if (video && typeof video === 'object') {
      videoUrl = await uploadToS3(video, 'video');
    }

    const question = await TrainingQuestion.create({
      text,
      category,
      imageUrl,
      videoUrl,
      addedBy: user._id,
    });

    return NextResponse.json(question);
  } catch (err) {
    return NextResponse.json(
      { error: 'Upload failed', details: err.message },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const foundUser = await User.findOne({ email }).lean();

    if (!foundUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (['admin', 'merchant', 'super-admin'].includes(foundUser.role)) {
      const questions = await TrainingQuestion.find(
        {},
        'text category imageUrl videoUrl addedBy timestamp'
      )
        .populate('addedBy', 'name email')
        .lean();

      const grouped = {
        intern: [],
        junior: [],
        advanced: [],
        senior: [],
        expert: [],
        master: [],
      };

      questions.forEach((q) => {
        const cat = q.category?.toLowerCase();
        if (grouped[cat]) {
          grouped[cat].push(q);
        }
      });

      return NextResponse.json(grouped);
    }

    const userLevelQuestions = await TrainingQuestion.find(
      { category: foundUser.level },
      'text category imageUrl videoUrl addedBy timestamp'
    )
      .populate('addedBy', 'name email')
      .lean();

    return NextResponse.json(userLevelQuestions);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await connectDB();
    const user = await getUserFromToken(req);

    if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const formData = await req.formData();

    const questionId = formData.get('questionId');
    const text = formData.get('text');
    const category = formData.get('category');
    const imageFile = formData.get('image');
    const videoFile = formData.get('video');

    if (!questionId || !text || !category) {
      return NextResponse.json(
        { error: 'questionId, text, and category are required' },
        { status: 400 }
      );
    }

    let updateData = { text, category };

    if (imageFile && typeof imageFile === 'object') {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = `question-images/${Date.now()}-${imageFile.name}`;

      const uploadParams = {
        Bucket: 'question--image',
        Key: fileName,
        Body: buffer,
        ContentType: imageFile.type || 'image/jpeg',
      };

      await s3Client.send(new PutObjectCommand(uploadParams));

      const imageUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
      updateData.imageUrl = imageUrl;
    }

    if (videoFile && typeof videoFile === 'object') {
      const arrayBuffer = await videoFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const fileName = `question-videos/${Date.now()}-${videoFile.name}`;

      const uploadParams = {
        Bucket: 'question--image',
        Key: fileName,
        Body: buffer,
        ContentType: videoFile.type || 'video/mp4',
      };

      await s3Client.send(new PutObjectCommand(uploadParams));

      const videoUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
      updateData.videoUrl = videoUrl;
    }

    const updated = await TrainingQuestion.findByIdAndUpdate(
      questionId,
      updateData,
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Question updated successfully',
      question: updated,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  await connectDB();

  const user = await getUserFromToken(req);
  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await req.json();

  if (!id) {
    return NextResponse.json(
      { error: 'Question ID is required' },
      { status: 400 }
    );
  }

  const deleted = await TrainingQuestion.findByIdAndDelete(id);

  if (!deleted) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json({
    message: 'Question deleted successfully',
    deleted,
  });
}
