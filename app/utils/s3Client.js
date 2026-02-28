import { S3Client } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  // old
  // region: "ap-south-1",
  // credentials: {
  //   accessKeyId: "AKIAT33KMPMPAMYABZ5Q",
  //   secretAccessKey: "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",
  // },
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export default s3Client;
