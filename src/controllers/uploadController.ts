import { Request, Response } from 'express';
import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { s3Client } from '../config/s3';
import { createResponse } from '../utils/responseHelper';
import heicConvert from 'heic-convert';

const BUCKET_NAME = '320d6128-c3b021bb-59f1-4c90-b27e-4428e48b03c6';

export async function compressAndResize(
  originalBuffer: Buffer,
  maxSizeBytes = 200 * 1024,
  format: 'jpeg' | 'heic' = 'jpeg'
): Promise<Buffer> {
  let quality = 80;

  const resizeImage = async (buffer: Buffer, quality: number): Promise<Buffer> => {
    const transformer = sharp(buffer).rotate().resize({
      width: 900,
      height: 900,
      fit: 'inside',
    });
    return format === 'jpeg' ? transformer.jpeg({ quality }).toBuffer() : transformer.toBuffer();
  };

  let resizedBuffer = await resizeImage(originalBuffer, quality);

  while (resizedBuffer.byteLength > maxSizeBytes && quality > 10) {
    quality -= 10;
    resizedBuffer = await resizeImage(originalBuffer, quality);
  }

  return resizedBuffer;
}

async function deleteOldAvatar(photoUrl: string): Promise<void> {
  const base = `/${BUCKET_NAME}/`;
  const index = photoUrl.indexOf(base);
  if (index !== -1) {
    const oldKey = photoUrl.substring(index + base.length);
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: oldKey,
      })
    );
  }
}

export const uploadAvatar = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;
    if (!currentUser) {
      return createResponse(res, 401, false, 'Unauthorized');
    }

    if (!req.file) {
      return createResponse(res, 400, false, 'No file uploaded');
    }

    const { buffer, mimetype } = req.file;
    let fileBuffer = buffer;
    let fileType: 'jpeg' | 'heic' = 'jpeg';

    // Конвертация HEIC в JPEG
    if (mimetype === 'image/heic' || mimetype === 'image/heif') {
      try {
        fileBuffer = await heicConvert({
          buffer,
          format: 'JPEG',
          quality: 0.8,
        });
        fileType = 'jpeg';
      } catch (error) {
        console.error('Error converting HEIC to JPEG:', error);
        return createResponse(res, 400, false, 'Error converting HEIC image');
      }
    }

    // Сжатие и изменение размера
    const compressedBuffer = await compressAndResize(fileBuffer, 200 * 1024, fileType);

    // Генерация уникального имени файла
    const fileKey = `avatars/${currentUser._id}/${uuidv4()}.${fileType}`;

    // Удаление старого аватара, если имеется
    if (currentUser.photoUrl) {
      await deleteOldAvatar(String(currentUser.photoUrl));
    }

    // Загрузка нового файла в S3
    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileKey,
        Body: compressedBuffer,
        ContentType: `image/${fileType}`,
      })
    );

    // Формирование нового URL
    const newPhotoUrl = `https://s3.timeweb.cloud/${BUCKET_NAME}/${fileKey}`;

    // Обновление данных пользователя
    currentUser.photoUrl = newPhotoUrl;
    await currentUser.save();

    return createResponse(res, 200, true, 'Avatar updated', { photoUrl: newPhotoUrl });
  } catch (error) {
    console.error('Error in uploadAvatar:', error);
    return createResponse(res, 500, false, 'Server error');
  }
};
