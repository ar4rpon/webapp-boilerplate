import { parse } from 'valibot';
import { defineQueue } from 'void';
import { db } from 'void/db';
import { completedJob } from '../db/schema.ts';
import { type JobMessage, ReceivedJobMessage } from '../src/job.ts';

export const maxBatchTimeout = 1;
export default defineQueue<JobMessage>(async (batch) => {
  for (const message of batch.messages) {
    const { id, owner, label } = parse(ReceivedJobMessage, message.body);
    await db
      .insert(completedJob)
      .values({ id, owner, label })
      .onConflictDoNothing({ target: completedJob.id });
    message.ack();
  }
});
