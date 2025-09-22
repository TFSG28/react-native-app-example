import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany();
  res.json(users);
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
  });
  res.json(user);
};

export const createUser = async (req: Request, res: Response) => {
  const { email, password, age } = req.body;
  const user = await prisma.user.create({
    data: { email, password, age },
  });
  res.status(201).json(user);
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { email, password, age } = req.body;
  const user = await prisma.user.update({
    where: { id },
    data: { email, password, age },
  });
  res.json(user);
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await prisma.user.delete({
    where: { id },
  });
  res.json(user);
};

