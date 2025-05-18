import { Request, Response } from 'express';
import Joi from 'joi';
import { createResponse } from '../../utils/responseHelper';
import { IUser } from '../../interfaces/IUser';

const updateNameSchema = Joi.object({
  firstName: Joi.string().trim().max(20).required().messages({
    'string.base': 'Имя должно быть строкой',
    'string.empty': 'Имя не может быть пустым',
    'string.max': 'Имя не может превышать 20 символов',
    'any.required': 'Имя обязательно',
  }),
  skipDateUpdate: Joi.boolean().optional(),
});

export const updateName = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = updateNameSchema.validate({
      firstName: req.body.firstName,
      skipDateUpdate: req.body.skipDateUpdate,
    });

    if (error) {
      return createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
    }

    const { firstName, skipDateUpdate } = value;
    const currentUser = req.user as IUser;

    const changeInterval = 7 * 24 * 60 * 60 * 1000; // 7 дней
    const now = new Date();

    if (!skipDateUpdate) {
      if (
        currentUser.lastFirstNameChange &&
        new Date(currentUser.lastFirstNameChange).getTime() + changeInterval > now.getTime()
      ) {
        return createResponse(res, 400, false, 'Имя можно менять не чаще, чем раз в 7 дней');
      }
      currentUser.lastFirstNameChange = now;
    }

    currentUser.firstName = firstName;
    await currentUser.save();

    createResponse(res, 200, true, 'Имя обновлено', { firstName });
  } catch (error) {
    console.error('Error in updateName:', error);
    createResponse(res, 500, false, 'Server error');
  }
};
