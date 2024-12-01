import { Request, Response } from 'express';
import { User, IUser } from '../models/User';
import { createResponse } from '../utils/responseHelper';

export const addUser: (req: Request, res: Response) => Promise<void> = async (_req: Request, res: Response) => {
  try {
    const randomNames: string[] = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
    const randomName: string = `${randomNames[Math.floor(Math.random() * randomNames.length)]}${
      Math.floor(Math.random() * 100) + 1
    }`;

    const newUser = new User({ name: randomName });
    await newUser.save();

    console.log('Пользователь создан: -> ', randomName);

    createResponse(res, 201, true, 'User created successfully.', newUser);
  } catch (error) {
    createResponse(res, 500, false, 'Ошибка при добавлении пользователя', error as Error);
  }
};

export const getUsers: (req: Request, res: Response) => Promise<void> = async (_req: Request, res: Response) => {
  try {
    const users: IUser[] = await User.find();

    createResponse(res, 200, true, 'Successfully get users', users);
  } catch (error) {
    createResponse(res, 500, false, 'Error while getting users', error as Error);
  }
};
