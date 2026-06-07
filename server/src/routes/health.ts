import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/summary', (_req, res) => {
  res.json({
    water: 0,
    calories: 0,
    sleep: 0,
    workouts: [],
    message: 'Health API scaffold is ready for database-backed logs.',
  });
});
