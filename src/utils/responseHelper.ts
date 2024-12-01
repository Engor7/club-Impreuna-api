import { Response } from 'express';

/**
 *  Универсальная функция для формирования ответа
 *  @param res - Объект ответа Express
 *  @param status - HTTP-статус ответа
 *  @param success - Указывает, успешен ли запрос
 *  @param message - Сообщение, описывающее результат
 *  @param data - Данные ответа (если есть)
 */

interface IApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

type CreateResponseType = <T>(res: Response, status: number, success: boolean, message: string, data?: T) => void;

export const createResponse: CreateResponseType = <T>(
  res: Response,
  status: number,
  success: boolean,
  message: string,
  data?: T
): void => {
  const responseData: T | string | undefined = data instanceof Error ? (data.message as string) : data;

  const response: IApiResponse<T | string> = {
    success,
    message,
    data: responseData,
  };

  res.status(status).json(response);
};
