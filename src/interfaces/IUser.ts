import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  _id: Types.ObjectId;
  sessionId: string; // Уникальный идентификатор сессии пользователя
  telegramId: number; // ID в Telegram
  firstName: string; // Имя пользователя
  lastFirstNameChange: Date; // Дата последнего изменения имени
  aboutText: string; // Обо мне
  username: string; // Имя пользователя в Telegram
  photoUrl: string; // URL фотографии пользователя
  color: number; // Цветовая тема
  city: string; // Город пользователя
  // Цель пользователя:
  // 1 - Серьезные отношения
  // 2 - Дружба и общение
  // 3 - Романтика или флирт
  // 4 - Короткие встречи или приключения
  purpose: 1 | 2 | 3 | 4;
  age: number | null; // Возраст пользователя (может быть null, если не указан)
  gender: 'male' | 'female' | ''; // Пол пользователя
  lastGenderChange: Date; // Дата последнего изменения пола
  coords: {
    lat: number;
    lon: number;
  }; // Координаты пользователя
  isPremium: boolean; // Статус премиум-подписки
  premiumExpireAt: Date | null; // Дата окончания премиум-подписки
  dailyReactionsUsed: number; // Количество использованных реакций за текущие сутки
  lastReactionsResetAt: Date; // Дата последнего сброса счётчика реакций
  minAgePreference: number; // Минимальный предпочтительный возраст для поиска
  maxAgePreference: number; // Максимальный предпочтительный возраст для поиска
  complaintsCount: number; // Количество жалоб на пользователя
  createdAt: Date; // Дата создания документа
  updatedAt: Date; // Дата последнего обновления документа
}

// Данные, приходящие от Telegram в поле 'user'
export interface ITelegramUserData {
  id: number;
  first_name: string;
  last_name?: string;
  username: string;
  language_code: string;
  allows_write_to_pm?: boolean;
  photo_url?: string;
}
