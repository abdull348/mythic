import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import connectDB from '@/lib/db';
import Project from '@/models/Project';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = 'project--card';

export async function GET() {
  try {
    await connectDB();
    const projects = await Project.find({});

    if (!projects.length) {
      return new Response(JSON.stringify({ message: 'No projects found' }), {
        status: 404,
      });
    }

    let migrated = [];

    for (const project of projects) {
      if (!project.imageUrl) {
        continue;
      }

      try {
        const response = await fetch(project.imageUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const contentType =
          response.headers.get('content-type') || 'image/jpeg';
        const extension = contentType.split('/')[1] || 'jpg';
        const fileName = `project-${project._id}-${Date.now()}.${extension}`;

        await s3Client.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: fileName,
            Body: buffer,
            ContentType: contentType,
          })
        );

        const newUrl = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        if (!project.oldImageUrl) {
          project.oldImageUrl = project.imageUrl;
        }

        project.imageUrl = newUrl;
        await project.save();

        migrated.push({ id: project._id, oldUrl: project.oldImageUrl, newUrl });
      } catch (err) {
        console.error(
          `❌ Failed to process Project ${project._id}:`,
          err.message
        );
      }
    }

    return new Response(
      JSON.stringify({ migratedCount: migrated.length, migrated }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Migration failed' }), {
      status: 500,
    });
  }
}
