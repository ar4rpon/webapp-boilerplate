import { defineHandler } from 'void';
import { getSession } from 'void/auth';
import { and, db, eq } from 'void/db';
import { completedJob } from '../../../db/schema.ts';

export const GET = defineHandler(async (c) => {
  const owner = getSession()?.user.id;
  if (!owner) return c.json({ error: 'Sign in first' }, 401);
  const [job] = await db
    .select({ label: completedJob.label })
    .from(completedJob)
    .where(and(eq(completedJob.owner, owner), eq(completedJob.id, c.req.param('id') ?? '')));
  return job ? c.json(job) : c.json({ error: 'No completed job found' }, 404);
});
