import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors, { CorsOptions } from 'cors';
import helmet from 'helmet';
import winston, { Logger } from 'winston';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss';
import { connectDB } from './config/db';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import cityRoutes from './routes/cityRoutes';

dotenv.config();

const app: Express = express();
const PORT: number = parseInt(process.env.PORT || '3000', 10);

// CORS
const allowedOrigin: string = process.env.ALLOWED_ORIGIN || '';

const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void): void => {
    if (!origin || origin === allowedOrigin) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: The origin ${origin} is not allowed`));
  },
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  credentials: true,
  optionsSuccessStatus: 204,
};

// Middleware
app.use(cors(corsOptions));
app.use(helmet());
app.use(express.json());
app.use(mongoSanitize());

// Защита от HPP
app.use((req: Request, _res: Response, next: NextFunction) => {
  ['query', 'params'].forEach((paramType) => {
    const paramObj = req[paramType as keyof Request];
    if (paramObj) {
      for (const key in paramObj) {
        if (Array.isArray(paramObj[key])) {
          paramObj[key] = paramObj[key][0];
        }
      }
    }
  });
  next();
});

// Защита от XSS
app.use((req: Request, _res: Response, next: NextFunction) => {
  const sanitizeInput = (input: unknown): unknown => {
    if (typeof input === 'string') {
      return xss(input);
    }
    if (typeof input === 'object' && input !== null) {
      const sanitizedObj: Record<string, unknown> = {};
      for (const key in input as Record<string, unknown>) {
        sanitizedObj[key] = sanitizeInput((input as Record<string, unknown>)[key]);
      }
      return sanitizedObj;
    }
    return input;
  };

  req.body = sanitizeInput(req.body) as Record<string, unknown>;
  req.query = sanitizeInput(req.query) as Record<string, string | string[]>;
  req.params = sanitizeInput(req.params) as Record<string, string>;

  next();
});

// Проверка на `Content-Type: application/json`
app.use((req: Request, res: Response, next: NextFunction): void => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && !req.is('application/json') && !req.is('multipart/form-data')) {
    res.status(400).json({ success: false, message: 'Invalid Content-Type' });
  } else {
    next();
  }
});

app.set('trust proxy', true);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/cities', cityRoutes);

// Логирование
const logger: Logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
  ],
});

// Обработка ошибок
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(`[${req.method}] ${req.url} - ${err.message} - IP: ${req.ip}`);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

// Start server
const startServer: () => Promise<void> = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, (): void => {
      console.log(`Server started successfully on port ${PORT}`);
    });
  } catch (error) {
    logger.error(`Error during server startup: ${error}`);
    process.exit(1);
  }
};

void startServer();
