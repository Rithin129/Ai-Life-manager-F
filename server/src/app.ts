import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { remindersRouter } from './routes/reminders.js';
import { tasksRouter } from './routes/tasks.js';
import { billsRouter } from './routes/bills.js';
import { healthRouter } from './routes/health.js';
import { notesRouter } from './routes/notes.js';
import { aiRouter } from './routes/ai.js';
import { integrationsRouter } from './routes/integrations.js';
import { vaultRouter } from './routes/vault.js';
import { config } from './config.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/healthcheck', (_req, res) => {
    res.json({
      ok: true,
      service: 'lifeos-server',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/reminders', remindersRouter);
  app.use('/api/tasks', tasksRouter);
  app.use('/api/bills', billsRouter);
  app.use('/api/health', healthRouter);
  app.use('/api/notes', notesRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/integrations', integrationsRouter);
  app.use('/api/vault', vaultRouter);

  app.use(errorHandler);

  return app;
}
