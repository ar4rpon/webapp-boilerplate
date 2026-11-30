import { defineQueue } from 'void';
import { db } from 'void/db';
import { completedJob } from '../db/schema.ts';
import type { Job } from '../src/job.ts';

export const maxBatchTimeout = 1;
export default defineQueue<Job>(async (batch) => {
  for (const message of batch.messages) {
    await db.insert(completedJob).values(message.body).onConflictDoNothing();
    message.ack();
  }
});
