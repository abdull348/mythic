import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import connectDB from '@/lib/db';
import GPU from '@/models/GPU';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = 'gpu--image';

export async function GET() {
  try {
    await connectDB();
    const gpus = await GPU.find({});

    if (!gpus.length) {
      return new Response(JSON.stringify({ message: 'No GPUs found' }), {
        status: 404,
      });
    }

    let migrated = [];

    for (const gpu of gpus) {
      if (!gpu.imageUrl) {
        continue;
      }

      try {
        const response = await fetch(gpu.imageUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const contentType =
          response.headers.get('content-type') || 'image/jpeg';
        const extension = contentType.split('/')[1] || 'jpg';
        const fileName = `gpu-${gpu._id}-${Date.now()}.${extension}`;

        await s3Client.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: fileName,
            Body: buffer,
            ContentType: contentType,
          })
        );

        const newUrl = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        if (!gpu.oldImageUrl) {
          gpu.oldImageUrl = gpu.imageUrl;
        }

        gpu.imageUrl = newUrl;
        await gpu.save();

        migrated.push({ id: gpu._id, oldUrl: gpu.oldImageUrl, newUrl });
      } catch (err) {
        console.error(`❌ Failed to process GPU ${gpu._id}:`, err.message);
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
