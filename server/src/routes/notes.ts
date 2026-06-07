import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { createId } from '../utils/id.js';

const noteSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

export const notesRouter = Router();

notesRouter.get('/', (_req, res) => {
  res.json(db.notes);
});

notesRouter.post('/', (req, res) => {
  const note = noteSchema.parse(req.body);
  const record = { id: createId('note'), ...note };
  db.notes.push(record);
  res.status(201).json(record);
});
