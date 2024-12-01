import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import userRoutes from './routes/userRoutes';

dotenv.config();

const app: Express = express();
const PORT: number = parseInt(process.env.PORT || '3000', 10);

app.use(express.json());
app.use('/api/users', userRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error) {
    console.log(err.stack);
    res.status(500).json({ success: false, message: err.message });
  } else {
    console.error('An unknown error occurred ', err);
    res.status(500).json({ success: false, message: ' Internal Server Error' });
  }
});

const startServer: () => Promise<void> = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log('Server started successful');
    });
  } catch (error) {
    console.error('Error during server startup: ', error);
    process.exit(1);
  }
};

void startServer();
