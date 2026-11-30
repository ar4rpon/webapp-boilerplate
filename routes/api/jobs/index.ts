import { safeParse } from 'valibot';
import { defineHandler } from 'void';
import { getSession } from 'void/auth';
import { queues } from 'void/queues';
import { JobInput } from '../../../src/job.ts';

export const POST = defineHandler(async (c) => {
  const owner = getSession()?.user.id;
  if (!owner) return c.json({ error: 'Sign in first' }, 401);
  const input = safeParse(JobInput, await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'Enter a label of 1 to 80 characters' }, 400);
  const id = crypto.randomUUID();
  await queues.jobs.send({ id, owner, label: input.output.label });
  return c.json({ id }, 202);
});
