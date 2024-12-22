import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors, { CorsOptions } from 'cors';
import helmet from 'helmet';
import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
import winston from 'winston';
import mongoSanitize from 'express-mongo-sanitize';
import { connectDB } from './config/db';
import userRoutes from './routes/userRoutes';

dotenv.config();

const app: Express = express();
const PORT: number = parseInt(process.env.PORT || '3000', 10);

const limiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

// Cors
const allowedOrigin: string = process.env.ALLOWED_ORIGIN || '';

const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (!origin || origin === allowedOrigin) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },

  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 204,
};

// Use middleware
app.use(cors(corsOptions));
app.use(helmet());
app.use(limiter);
app.use(express.json());
app.use(mongoSanitize());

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

const logger = winston.createLogger({
  level: 'info',
  transports: [
    new winston.transports.Console(),
    // При желании - файл
    // new winston.transports.File({ filename: 'error.log', level: 'error' }),
  ],
});

// Middleware winston
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error) {
    logger.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  } else {
    logger.error('An unknown error occurred: ' + err);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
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
