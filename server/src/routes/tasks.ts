import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { createId } from '../utils/id.js';

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.string(),
  deadline: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
});

export const tasksRouter = Router();

tasksRouter.get('/', (_req, res) => {
  res.json(db.tasks);
});

tasksRouter.post('/', (req, res) => {
  const task = taskSchema.parse(req.body);
  const record = { id: createId('task'), ...task };
  db.tasks.push(record);
  res.status(201).json(record);
});
