import mongoose from 'mongoose';

export const connectDB: () => Promise<void> = async (): Promise<void> => {
  const mongoUri = `mongodb://${process.env.MONGODB_USERNAME ?? ''}:${encodeURIComponent(
    process.env.MONGODB_PASSWORD ?? ''
  )}@${process.env.MONGODB_HOST ?? ''}:${process.env.MONGODB_PORT ?? ''}/${
    process.env.MONGODB_DBNAME ?? ''
  }?authSource=admin&directConnection=true`;

  try {
    await mongoose.connect(mongoUri);
    console.log('Успешно подключено к MongoDB');
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error('Ошибка подключения к MongoDB:', err.message);
    } else {
      console.error('Неизвестная ошибка подключения к MongoDB:', err);
    }
    throw err;
  }
};
