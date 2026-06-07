import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { createId } from '../utils/id.js';
import { decryptSecret, encryptSecret } from '../services/vault/encryptionService.js';

const vaultSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  value: z.string().min(1),
  notes: z.string().optional(),
});

export const vaultRouter = Router();

vaultRouter.get('/', (_req, res) => {
  res.json(
    db.vaultItems.map((item) => ({
      ...item,
      value: decryptSecret(item.value),
    }))
  );
});

vaultRouter.post('/', (req, res) => {
  const item = vaultSchema.parse(req.body);
  const record = {
    id: createId('vault'),
    ...item,
    value: encryptSecret(item.value),
  };
  db.vaultItems.push(record);
  res.status(201).json({
    ...record,
    value: decryptSecret(record.value),
  });
});
