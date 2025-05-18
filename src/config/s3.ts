import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  endpoint: 'https://s3.timeweb.cloud',
  region: 'ru-1',
  forcePathStyle: true,
  credentials: {
    accessKeyId: 'JCNCCJCXU9ZJVT38SUC4',
    secretAccessKey: '2eqZH9lGW8DiyAPPruuSkquEWDZEzjaESINk3uOv',
  },
});
