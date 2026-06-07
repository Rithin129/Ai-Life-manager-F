import { Router } from 'express';
import { getGoogleAuthUrl, syncGoogleCalendar } from '../services/calendar/googleCalendarService.js';

export const integrationsRouter = Router();

integrationsRouter.get('/google/auth-url', (_req, res) => {
  res.json({
    url: getGoogleAuthUrl(),
  });
});

integrationsRouter.post('/google/sync', async (_req, res) => {
  const result = await syncGoogleCalendar();
  res.json(result);
});
