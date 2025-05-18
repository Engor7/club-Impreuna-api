import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt, { Secret } from 'jsonwebtoken';
import { User } from '../models/User';

// Интерфейс полезной нагрузки токена
interface ITokenPayload {
  userId: string;
  sessionId: string;
  iat: number;
  exp: number;
}

export const authMiddleware: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret: Secret | undefined = process.env.JWT_SECRET;

    if (!jwtSecret) {
      res.status(500).json({ success: false, message: 'JWT secret not configured' });
      return;
    }

    // Расшифровываем токен
    const decoded = jwt.verify(token, jwtSecret) as ITokenPayload;
    const { userId, sessionId } = decoded;

    // Проверяем, есть ли такой пользователь и совпадает ли sessionId
    const userFromDb = await User.findById(userId);
    if (!userFromDb || userFromDb.sessionId !== sessionId) {
      res.status(401).json({ success: false, message: 'Invalid session' });
      return;
    }

    // Добавляем найденного пользователя в req
    req.user = userFromDb;
    next(); // Переходим к следующему middleware/route
  } catch {
    res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};
