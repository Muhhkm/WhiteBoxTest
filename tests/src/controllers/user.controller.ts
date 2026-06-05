import { Request, Response } from 'express';
import * as userService from '../services/user.service';

export const createUser = (req: Request, res: Response): void => {
  try {
    const { name, email } = req.body;
    const user = userService.createUser(name, email);
    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getAllUsers = (req: Request, res: Response): void => {
  const users = userService.getAllUsers();
  res.status(200).json(users);
};

export const getUserById = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }

  const user = userService.getUserById(id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  
  res.status(200).json(user);
};

export const updateUser = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }

  try {
    const { name, email } = req.body;
    const updated = userService.updateUser(id, name, email);
    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteUser = (req: Request, res: Response): void => {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }

  const deleted = userService.deleteUser(id);
  if (!deleted) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.status(200).json({ message: 'User deleted successfully' });
};
