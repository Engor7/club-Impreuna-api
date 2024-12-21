import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors, { CorsOptions } from 'cors';
import { connectDB } from './config/db';
import userRoutes from './routes/userRoutes';

dotenv.config();

const app: Express = express();
const PORT: number = parseInt(process.env.PORT || '3000', 10);

// Cors
const isProduction: boolean = process.env.NODE_ENV === 'production';
const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void): void => {
    const allowedOrigins: string[] = isProduction ? ['https://impreuna.ru'] : ['https://imp.ru.tuna.am'];

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      console.log('2');
    } else {
      console.log(1);
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// Use middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use('/api/users', userRoutes);

// Error handling middleware
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error) {
    console.log(err.stack);
    res.status(500).json({ success: false, message: err.message });
  } else {
    console.error('An unknown error occurred ', err);
    res.status(500).json({ success: false, message: ' Internal Server Error' });
  }
});

// Start server
const startServer: () => Promise<void> = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log('Server started successful', PORT);
    });
  } catch (error) {
    console.error('Error during server startup: ', error);
    process.exit(1);
  }
};

void startServer();
