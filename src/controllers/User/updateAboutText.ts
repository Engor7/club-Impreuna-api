import { Request, Response } from 'express';
import Joi from 'joi';
import { createResponse } from '../../utils/responseHelper';
import { IUser } from '../../interfaces/IUser';

const updateAboutTextSchema = Joi.object({
  aboutText: Joi.string()
    .trim()
    .allow('')
    .max(200)
    .pattern(/^(?!\d+$).*/, { name: 'notOnlyDigits' })
    .messages({
      'string.base': 'aboutText должен быть строкой',
      'string.max': 'aboutText должен содержать не более 200 символов',
      'string.pattern.name': 'aboutText не может состоять только из цифр',
    }),
});

export const updateAboutText = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      return createResponse(res, 401, false, 'Пользователь не аутентифицирован');
    }

    const { error, value } = updateAboutTextSchema.validate({
      aboutText: typeof req.body.aboutText === 'string' ? req.body.aboutText : '',
    });

    if (error) {
      return createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
    }

    const { aboutText } = value;
    const currentUser = req.user as IUser;
    currentUser.aboutText = aboutText;
    await currentUser.save();

    createResponse(res, 200, true, 'Поле "Текст анкеты" обновлено', { aboutText });
  } catch (error) {
    console.error('Error in updateAboutText:', error);
    createResponse(res, 500, false, 'Server error');
  }
};
