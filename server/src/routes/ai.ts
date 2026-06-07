import { Router } from 'express';
import { z } from 'zod';
import { generateLifeInsight } from '../services/ai/geminiService.js';

const promptSchema = z.object({
  prompt: z.string().min(1),
});

export const aiRouter = Router();

aiRouter.post('/insight', async (req, res) => {
  const { prompt } = promptSchema.parse(req.body);
  const response = await generateLifeInsight(prompt);
  res.json(response);
});
