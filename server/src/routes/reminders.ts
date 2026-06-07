import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { createId } from '../utils/id.js';

const reminderSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.string(),
  dueDate: z.string(),
  time: z.string().optional(),
  recurrence: z.string(),
  notificationType: z.string(),
  priority: z.string(),
  completed: z.boolean().default(false),
});

export const remindersRouter = Router();

remindersRouter.get('/', (_req, res) => {
  res.json(db.reminders);
});

remindersRouter.post('/', (req, res) => {
  const reminder = reminderSchema.parse(req.body);
  const record = { id: createId('rem'), ...reminder };
  db.reminders.push(record);
  res.status(201).json(record);
});
