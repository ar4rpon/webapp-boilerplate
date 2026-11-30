import { safeParse } from 'valibot';
import { expect, test } from 'vitest';
import { ReceivedJobMessage, SubmitJobInput } from './job.ts';

test('only the server assigns the owner and ID', () => {
  expect(safeParse(SubmitJobInput, { label: ' OK ' }).output).toEqual({ label: 'OK' });
  expect(safeParse(SubmitJobInput, { label: 'OK', owner: 'other' }).success).toBe(false);
});
test('an unknown message version cannot fall back to the legacy parser', () => {
  const body = { id: crypto.randomUUID(), owner: 'owner', label: 'job' };
  expect(safeParse(ReceivedJobMessage, { ...body, version: 2 }).success).toBe(false);
  expect(safeParse(ReceivedJobMessage, { ...body, label: ' ' }).success).toBe(false);
});
