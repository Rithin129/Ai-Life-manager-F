import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { createId } from '../utils/id.js';

const billSchema = z.object({
  name: z.string().min(1),
  amount: z.number().nonnegative(),
  dueDate: z.string(),
  category: z.string(),
  status: z.enum(['due', 'upcoming', 'paid', 'overdue']).default('upcoming'),
});

export const billsRouter = Router();

billsRouter.get('/', (_req, res) => {
  res.json(db.bills);
});

billsRouter.post('/', (req, res) => {
  const bill = billSchema.parse(req.body);
  const record = { id: createId('bill'), ...bill };
  db.bills.push(record);
  res.status(201).json(record);
});
