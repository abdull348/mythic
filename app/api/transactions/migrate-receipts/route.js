import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import connectDB from '@/lib/db';
import Transaction from '@/models/Transaction';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = 'deposit--reciept';

export async function GET() {
  try {
    await connectDB();

    const transactions = await Transaction.find({
      receiptImageUrl: { $exists: true, $ne: null },
    });

    if (!transactions.length) {
      return new Response(
        JSON.stringify({ message: 'No transactions with receipts found' }),
        {
          status: 404,
        }
      );
    }

    let migrated = [];

    for (const tx of transactions) {
      if (!tx.receiptImageUrl) {
        continue;
      }

      try {
        const response = await fetch(tx.receiptImageUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const contentType =
          response.headers.get('content-type') || 'image/jpeg';
        const extension = contentType.split('/')[1] || 'jpg';
        const fileName = `transaction-${tx._id}-${Date.now()}.${extension}`;

        await s3Client.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: fileName,
            Body: buffer,
            ContentType: contentType,
          })
        );

        const newUrl = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        if (!tx.oldReceiptImageUrl) {
          tx.oldReceiptImageUrl = tx.receiptImageUrl;
        }

        tx.receiptImageUrl = newUrl;
        await tx.save();

        migrated.push({ id: tx._id, oldUrl: tx.oldReceiptImageUrl, newUrl });
      } catch (err) {
        console.error(
          `❌ Failed to process Transaction ${tx._id}:`,
          err.message
        );
      }
    }

    return new Response(
      JSON.stringify({ migratedCount: migrated.length, migrated }),
      {
        status: 200,
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Migration failed' }), {
      status: 500,
    });
  }
}
