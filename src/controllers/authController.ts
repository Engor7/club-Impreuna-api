import { Request, Response } from 'express';
import jwt, { Secret } from 'jsonwebtoken';
import { randomUUID } from 'crypto';

import { createResponse } from '../utils/responseHelper';
import { validateTelegramInitData } from '../utils/validateTelegram';
import { ITelegramUserData, IUser } from '../interfaces/IUser';
import { User } from '../models/User';

type AuthUser = (req: Request, res: Response) => Promise<void>;

export const authUser: AuthUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const initData: string | undefined = req.body?.initData;
    const botToken: string | undefined = process.env.BOT_TOKEN;
    const jwtSecret: Secret | undefined = process.env.JWT_SECRET;

    // await delay(5000);

    // 1. Проверяем наличие initData, BOT_TOKEN, JWT_SECRET
    if (!initData) {
      return createResponse(res, 400, false, 'No initData');
    }
    if (!botToken) {
      return createResponse(res, 500, false, 'No BOT_TOKEN');
    }
    if (!jwtSecret) {
      return createResponse(res, 500, false, 'No JWT_SECRET');
    }

    // 2. Валидируем initData
    const isValid: boolean = validateTelegramInitData(initData, botToken);
    if (!isValid) {
      return createResponse(res, 401, false, 'Invalid initData');
    }

    // 3. Парсим параметры из initData
    const decodedInitData: string = decodeURIComponent(initData);
    const params: URLSearchParams = new URLSearchParams(decodedInitData);

    // Извлекаем JSON-строку из 'user'
    const userParam: string | null = params.get('user');
    if (!userParam) {
      return createResponse(res, 400, false, 'No user param in initData');
    }

    // Парсим JSON с данными пользователя
    const userData: ITelegramUserData = JSON.parse(userParam);
    const telegramId: number = userData.id;
    const firstName: string = userData.first_name || '';
    const lastName: string = userData.last_name || '';
    const username: string = userData.username;
    const photoUrl: string = '';

    if (!telegramId || !username) {
      return createResponse(res, 400, false, 'No TelegramID or username');
    }

    // 4. Ищем пользователя в базе
    let existingUser: IUser | null = await User.findOne({ telegramId });
    let isNewUser: boolean = true;

    // 5. Пользователь найден
    if (existingUser) {
      isNewUser = false;

      // Обновляем username и sessionId у пользователя
      existingUser.username = username;
      existingUser.sessionId = randomUUID();

      await existingUser.save();
    } else {
      // Пользователь не найден - создаём нового

      const newUser = new User({
        telegramId,
        firstName,
        lastName,
        username,
        photoUrl,
        sessionId: randomUUID(),
      });

      await newUser.save();
      existingUser = newUser;
    }

    // 6. Генерируем JWT
    const token: string = jwt.sign(
      {
        userId: existingUser._id.toString(),
        sessionId: existingUser.sessionId,
      },
      jwtSecret,
      { expiresIn: '1d' }
    );

    // 7. Клонируем объект пользователя и удаляем лишние поля
    const sanitizedUser = existingUser.toObject();
    delete sanitizedUser._id;
    delete sanitizedUser.sessionId;
    delete sanitizedUser.telegramId;
    delete sanitizedUser.username;
    delete sanitizedUser.dailyReactionsUsed;
    delete sanitizedUser.lastReactionsResetAt;
    delete sanitizedUser.createdAt;
    delete sanitizedUser.updatedAt;
    delete sanitizedUser.__v;

    // 8. Отправляем ответ
    return createResponse(res, 200, true, 'OK init', {
      user: sanitizedUser,
      isNewUser,
      token,
    });
  } catch (e) {
    console.error('Error in authUser:', e);
    return createResponse(res, 500, false, 'Server error');
  }
};
