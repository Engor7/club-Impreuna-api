import { Request, Response } from 'express';
import Joi from 'joi';
import { createResponse } from '../../utils/responseHelper';
import { IUser } from '../../interfaces/IUser';

const updatePreferencesSchema = Joi.object({
  minAgePreference: Joi.number().integer().min(16).required().messages({
    'number.base': 'minAgePreference должен быть числом',
    'number.min': 'Минимальный возраст должен быть не меньше 16',
    'any.required': 'Минимальный возраст обязателен',
  }),
  maxAgePreference: Joi.number().integer().min(16).required().messages({
    'number.base': 'maxAgePreference должен быть числом',
    'number.min': 'Максимальный возраст должен быть не меньше 16',
    'any.required': 'Максимальный возраст обязателен',
  }),
}).custom((obj, helpers) => {
  if (obj.maxAgePreference < obj.minAgePreference) {
    return helpers.error('any.invalid', { message: 'Максимальный возраст не может быть меньше минимального' });
  }
  return obj;
});

export const updatePreferences = async (req: Request, res: Response): Promise<void> => {
  try {
    const { minAgePreference, maxAgePreference } = req.body;
    const { error, value } = updatePreferencesSchema.validate({ minAgePreference, maxAgePreference });

    if (error) {
      return createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
    }

    const currentUser = req.user as IUser | undefined;
    if (!currentUser) {
      return createResponse(res, 401, false, 'Пользователь не авторизован');
    }

    currentUser.minAgePreference = value.minAgePreference;
    currentUser.maxAgePreference = value.maxAgePreference;
    await currentUser.save();

    createResponse(res, 200, true, 'Предпочтения обновлены', {
      minAgePreference: value.minAgePreference,
      maxAgePreference: value.maxAgePreference,
    });
  } catch (err) {
    console.error('Error in updatePreferences:', err);
    createResponse(res, 500, false, 'Server error');
  }
};
