import { Request, Response } from 'express';
import Joi from 'joi';
import { City } from '../models/City';
import { createResponse } from '../utils/responseHelper';

const querySchema = Joi.object({
  search: Joi.string().allow('').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(1000).default(100),
});

export const getCities = async (req: Request, res: Response): Promise<void> => {
  try {
    // Валидация query-параметров
    const { error, value } = querySchema.validate(req.query);
    if (error) {
      createResponse(res, 400, false, `Ошибка в параметрах запроса: ${error.message}`);
      return;
    }

    const { search, page, limit } = value;

    // Формирование фильтра для поиска
    let filter = {};
    if (search && search.length >= 2) {
      filter = { name: { $regex: search, $options: 'i' } };
    }

    const skip = (page - 1) * limit;
    const total = await City.countDocuments(filter);
    const cities = await City.find(filter).sort({ population: -1 }).skip(skip).limit(limit);

    createResponse(res, 200, true, 'Список городов', {
      total,
      page,
      limit,
      cities,
    });
  } catch (e) {
    console.error('Error in getCities:', e);
    createResponse(res, 500, false, 'Server error');
  }
};
