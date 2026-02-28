import connectDB from '@/lib/db';
import Project from '@/models/Project';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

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

    let uploadedImageUrl = body.imageUrl;
    if (uploadedImageUrl && uploadedImageUrl.startsWith('data:')) {
      try {
        const base64Data = Buffer.from(
          uploadedImageUrl.split(',')[1],
          'base64'
        );
        const contentType =
          uploadedImageUrl.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
        const fileExtension = contentType.split('/')[1];
        const fileName = `project-${Date.now()}.${fileExtension}`;

        const uploadParams = {
          Bucket: 'project--card',
          Key: fileName,
          Body: base64Data,
          ContentType: contentType,
        };

        await s3Client.send(new PutObjectCommand(uploadParams));
        uploadedImageUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
      } catch (uploadError) {
        return new Response(
          JSON.stringify({ error: 'Failed to upload project image to S3' }),
          { status: 500 }
        );
      }
    }

    body.imageUrl = uploadedImageUrl;
    body.userId = user._id;

    const project = await Project.create(body);

    return new Response(JSON.stringify(project), { status: 201 });
  } catch (err) {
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

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('id');

    if (projectId) {
      const project = await Project.findById(projectId);
      if (!project) {
        return new Response(JSON.stringify({ error: 'Project not found' }), {
          status: 404,
        });
      }
      return new Response(JSON.stringify(project), { status: 200 });
    }

    let projects = [];

    const levels = [
      'intern',
      'junior',
      'advanced',
      'senior',
      'expert',
      'master',
    ];

    if (user.role === 'super-admin') {
      projects = await Project.find();
    } else if (user.role === 'admin') {
      const linkedMerchants = await User.find({
        role: 'merchant',
        referralCode: user.invitationCode,
      }).select('_id');

      const merchantIds = linkedMerchants.map((m) => m._id);
      projects = await Project.find({ userId: { $in: merchantIds } });
    } else if (user.role === 'merchant') {
      projects = await Project.find({ userId: user._id });
    } else if (user.role === 'user') {
      const merchant = await User.findOne({
        role: 'merchant',
        invitationCode: user.referralCode,
      }).select('_id');

      if (merchant) {
        const currentLevelIndex = levels.indexOf(user.level);

        if (currentLevelIndex > 0) {
          const targetLevel = levels[currentLevelIndex - 1];
          projects = await Project.find({
            userId: merchant._id,
            projectLevel: targetLevel,
          });
        } else {
          projects = [];
        }
      } else {
        projects = [];
      }
    }

    return new Response(JSON.stringify(projects), { status: 200 });
  } catch (err) {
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
    const { _id, ...updateData } = body;

    if (!_id) {
      return new Response(JSON.stringify({ error: 'Project ID is required' }), {
        status: 400,
      });
    }

    if (updateData.imageUrl && updateData.imageUrl.startsWith('data:')) {
      try {
        const base64Data = Buffer.from(
          updateData.imageUrl.split(',')[1],
          'base64'
        );
        const contentType =
          updateData.imageUrl.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
        const fileExtension = contentType.split('/')[1];
        const fileName = `project-${Date.now()}.${fileExtension}`;

        const uploadParams = {
          Bucket: 'project-card',
          Key: fileName,
          Body: base64Data,
          ContentType: contentType,
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        updateData.imageUrl = `https://${uploadParams.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
      } catch (uploadError) {
        return new Response(
          JSON.stringify({ error: 'Failed to upload image to S3' }),
          { status: 500 }
        );
      }
    }

    const updated = await Project.findByIdAndUpdate(_id, updateData, {
      new: true,
    });

    if (!updated) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404,
      });
    }

    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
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
    const id = searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing project ID' }), {
        status: 400,
      });
    }

    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404,
      });
    }

    return new Response(
      JSON.stringify({ message: 'Project deleted successfully' }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
