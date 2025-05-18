import { Request, Response } from 'express';
import Joi from 'joi';
import { createResponse } from '../../utils/responseHelper';
import { IUser } from '../../interfaces/IUser';

// Валидация цели знакомства
const updatePurposeSchema = Joi.object({
  purpose: Joi.number().integer().valid(1, 2, 3, 4).required().messages({
    'number.base': 'Цель должна быть числом',
    'any.only': 'Цель должна быть одной из [1,2,3,4]',
    'any.required': 'Цель обязательна',
  }),
});

// Допустимые цели для пользователей младше 18 лет
const allowedPurposesForMinors = [1, 2];

export const updatePurpose = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = updatePurposeSchema.validate(req.body);

    if (error) {
      return createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
    }

    const currentUser = req.user as IUser;
    const { purpose } = value;

    const isMinor = currentUser.age !== null && currentUser.age < 18;

    if (isMinor && !allowedPurposesForMinors.includes(purpose)) {
      return createResponse(
        res,
        400,
        false,
        'Для пользователей младше 18 допустимы только цели: Серьёзные отношения или Дружба и общение'
      );
    }

    currentUser.purpose = purpose;
    await currentUser.save();

    createResponse(res, 200, true, 'Цель знакомства успешно обновлена', { purpose });
  } catch (error) {
    console.error('Ошибка в updatePurpose:', error);
    createResponse(res, 500, false, 'Ошибка сервера');
  }
};
