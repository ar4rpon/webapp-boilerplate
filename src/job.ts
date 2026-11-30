import * as v from 'valibot';

export const JobInput = v.object({
  label: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(80)),
});
export type Job = { id: string; owner: string; label: string };
