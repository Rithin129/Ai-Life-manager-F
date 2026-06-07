import { Router } from 'express';

export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const { email } = req.body as { email?: string };

  res.json({
    token: 'dev-token',
    user: {
      id: 'user_dev',
      email: email || 'demo@lifeos.app',
      name: 'LifeOS Demo User',
    },
  });
});

authRouter.get('/me', (_req, res) => {
  res.json({
    id: 'user_dev',
    email: 'demo@lifeos.app',
    name: 'LifeOS Demo User',
  });
});
