import type { BillRecord, NoteRecord, ReminderRecord, TaskRecord, VaultRecord } from '../types.js';

interface InMemoryDb {
  reminders: ReminderRecord[];
  tasks: TaskRecord[];
  bills: BillRecord[];
  notes: NoteRecord[];
  vaultItems: VaultRecord[];
}

export const db: InMemoryDb = {
  reminders: [],
  tasks: [],
  bills: [],
  notes: [],
  vaultItems: [],
};
