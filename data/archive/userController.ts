import { Request, Response } from 'express';
import xss from 'xss';
import Joi from 'joi';
import { createResponse } from '../../src/utils/responseHelper';
import { City } from '../../src/models/City';
import { IUser } from '../../src/interfaces/IUser';

// Схема валидации входных данных через Joi
const updateUserSchema = Joi.object({
  firstName: Joi.string().optional().trim().max(100).messages({ 'string.base': 'firstName должен быть строкой' }),
  lastName: Joi.string().optional().trim().max(100).messages({ 'string.base': 'lastName должен быть строкой' }),
  color: Joi.number().integer().min(1).max(20).optional().messages({
    'number.base': 'color должен быть числом',
    'number.min': 'color не может быть меньше 1',
    'number.max': 'color не может быть больше 20',
  }),
  cityId: Joi.string().optional().trim().messages({ 'string.base': 'cityId должен быть строкой' }),
  purpose: Joi.number().integer().valid(1, 2, 3, 4).optional().messages({
    'number.base': 'purpose должен быть числом',
    'any.only': 'purpose должен быть одним из [1,2,3,4]',
  }),
  // Возраст при обновлении должен быть от 16 до 99 (0 – по умолчанию, менять на 0 нельзя)
  age: Joi.number().integer().min(16).max(99).optional().messages({
    'number.base': 'age должен быть числом',
    'number.min': 'Возраст должен быть не меньше 16',
    'number.max': 'Возраст не должен быть больше 99',
  }),
  gender: Joi.string().valid('male', 'female', '').optional().messages({
    'any.only': 'gender должен быть "male", "female" или пустой строкой',
  }),
  minAgePreference: Joi.number().integer().min(16).optional().messages({
    'number.base': 'minAgePreference должен быть числом',
    'number.min': 'minAgePreference не может быть меньше 16',
  }),
  maxAgePreference: Joi.number().integer().min(16).optional().messages({
    'number.base': 'maxAgePreference должен быть числом',
    'number.min': 'maxAgePreference не может быть меньше 16',
  }),
  aboutText: Joi.string()
    .optional()
    .trim()
    .min(20)
    .max(150)
    .pattern(/^(?!\d+$).*/, { name: 'notOnlyDigits' })
    .messages({
      'string.base': 'aboutText должен быть строкой',
      'string.empty': 'aboutText не может быть пустым',
      'string.min': 'aboutText должен содержать не менее 20 символов',
      'string.max': 'aboutText должен содержать не более 150 символов',
      'string.pattern.name': 'aboutText не может состоять только из цифр',
    }),
}).custom((obj, helpers) => {
  // Если заданы оба поля minAgePreference и maxAgePreference, проверяем, что maxAgePreference не меньше minAgePreference
  if (obj.minAgePreference !== undefined && obj.maxAgePreference !== undefined) {
    if (obj.maxAgePreference < obj.minAgePreference) {
      return helpers.error('any.invalid', { message: 'maxAgePreference не может быть меньше minAgePreference' });
    }
  }
  return obj;
});

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    // Проверяем, что пользователь уже установлен в req.user (через authMiddleware)
    const currentUser = req.user as IUser | undefined;
    if (!currentUser) {
      createResponse(res, 401, false, 'User not found in request');
      return;
    }

    // Очищаем входящие данные через xss
    const rawData = {
      firstName: xss(req.body.firstName || ''),
      lastName: xss(req.body.lastName || ''),
      color: req.body.color, // число
      cityId: xss(req.body.cityId || ''),
      purpose: req.body.purpose, // число (1..4)
      age: req.body.age, // число
      gender: xss(req.body.gender || ''), // 'male', 'female', ''
      minAgePreference: req.body.minAgePreference, // число
      maxAgePreference: req.body.maxAgePreference, // число
      aboutText: xss(req.body.aboutText || ''),
    };

    // Валидируем данные через Joi
    const { error, value } = updateUserSchema.validate(rawData, { abortEarly: false });
    if (error) {
      return createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
    }

    // Извлекаем валидированные значения
    const { firstName, lastName, color, cityId, purpose, age, gender, minAgePreference, maxAgePreference, aboutText } =
      value;

    // Интервал изменения определённых полей установлен для тестов в 2 минуты
    // В продакшене замените на: 7 * 24 * 60 * 60 * 1000 (7 дней)
    const changeInterval = 2 * 60 * 1000;
    const now = new Date();

    // 1. Обновление имени (firstName)
    if (firstName && firstName !== currentUser.firstName) {
      const diff = now.getTime() - new Date(currentUser.lastFirstNameChange).getTime();
      if (diff < changeInterval) {
        createResponse(res, 400, false, 'Имя можно менять раз в 7 дней');
        return;
      }
      currentUser.firstName = firstName;
      currentUser.lastFirstNameChange = now;
    }

    // 2. Обновление фамилии (lastName)
    if (lastName && lastName !== currentUser.lastName) {
      const diff = now.getTime() - new Date(currentUser.lastNameChange).getTime();
      if (diff < changeInterval) {
        createResponse(res, 400, false, 'Фамилию можно менять раз в 7 дней');
        return;
      }
      currentUser.lastName = lastName;
      currentUser.lastNameChange = now;
    }

    // 3. Обновление цветовой темы (color)
    if (typeof color === 'number') {
      currentUser.color = color;
    }

    // 4. Обновление города и координат
    if (cityId) {
      const foundCity = await City.findById(cityId);
      if (!foundCity) {
        createResponse(res, 404, false, 'Город не найден');
        return;
      }
      currentUser.city = foundCity.name;
      // Обновляем координаты пользователя (lat и lon) аналогично городу
      currentUser.coords = {
        lat: foundCity.coords.lat,
        lon: foundCity.coords.lon,
      };
    }

    // 5. Обновление цели (purpose)
    if (typeof purpose === 'number') {
      currentUser.purpose = purpose as 1 | 2 | 3 | 4;
    }

    // 6. Обновление возраста (age)
    if (typeof age === 'number') {
      // Если возраст уже выбран (отличен от 0) – его нельзя сбросить в 0
      if (currentUser.age !== 0 && age === 0) {
        createResponse(res, 400, false, 'Возраст не может быть сброшен в 0');
        return;
      }
      currentUser.age = age;
    }

    // 7. Обновление пола (gender)
    if (gender && gender !== currentUser.gender) {
      const diff = now.getTime() - new Date(currentUser.lastGenderChange).getTime();
      if (diff < changeInterval) {
        createResponse(res, 400, false, 'Пол можно менять раз в 7 дней');
        return;
      }
      currentUser.gender = gender;
      currentUser.lastGenderChange = now;
    }

    // 8. Обновление минимального предпочтительного возраста (minAgePreference)
    if (typeof minAgePreference === 'number') {
      currentUser.minAgePreference = minAgePreference;
    }

    // 9. Обновление максимального предпочтительного возраста (maxAgePreference)
    if (typeof maxAgePreference === 'number') {
      // Если minAgePreference не передан, сравниваем с уже установленным значением
      if (
        minAgePreference === undefined &&
        currentUser.minAgePreference &&
        maxAgePreference < currentUser.minAgePreference
      ) {
        createResponse(res, 400, false, 'maxAgePreference не может быть меньше minAgePreference');
        return;
      }
      currentUser.maxAgePreference = maxAgePreference;
    }

    // 10. Если minAgePreference < 18, то цель (purpose) не может быть 3 или 4 – заменяем на 2
    if (currentUser.minAgePreference < 18 && [3, 4].includes(currentUser.purpose)) {
      currentUser.purpose = 2 as 1 | 2 | 3 | 4; // Автоматически заменяем на "Дружба и общение"
    }

    // 11. Обновление поля aboutText
    if (aboutText && aboutText !== currentUser.aboutText) {
      currentUser.aboutText = aboutText;
    }

    // Сохраняем изменения в базе данных
    await currentUser.save();

    // Формируем объект с безопасными данными для ответа (без чувствительной информации)
    const safeData = {
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      gender: currentUser.gender,
      age: currentUser.age,
      color: currentUser.color,
      purpose: currentUser.purpose,
      city: currentUser.city,
      minAgePreference: currentUser.minAgePreference,
      maxAgePreference: currentUser.maxAgePreference,
      photoUrl: currentUser.photoUrl,
      lastFirstNameChange: currentUser.lastFirstNameChange,
      lastNameChange: currentUser.lastNameChange,
      lastGenderChange: currentUser.lastGenderChange,
      aboutText: currentUser.aboutText,
    };

    // Отправляем успешный ответ с обновлёнными данными
    createResponse(res, 200, true, 'Данные обновлены', safeData);
  } catch (error) {
    console.error('Error in updateUser:', error);
    createResponse(res, 500, false, 'Server error');
  }
};
