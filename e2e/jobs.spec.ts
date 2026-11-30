import { readFile } from 'node:fs/promises';
import type { FateOperation } from '@nkzw/fate';
import { type APIRequestContext, expect, test } from '@playwright/test';

async function rpc(api: APIRequestContext, operation: FateOperation) {
  const response = await api.post('/fate', { data: { version: 1, operations: [operation] } });
  expect(response.ok()).toBeTruthy();
  return (await response.json()).results[0];
}
async function signup(api: APIRequestContext) {
  const response = await api.post('/api/auth/sign-up/email', {
    headers: { origin: 'http://localhost:6101' },
    data: {
      name: 'Queue tester',
      email: `tester-${crypto.randomUUID()}@example.test`,
      password: crypto.randomUUID(),
    },
  });
  expect(response.ok()).toBeTruthy();
  return (await response.json()).user.id as string;
}

test('signed-in user submits through fate and reads the completed job', async ({ page }) => {
  const submit = {
    kind: 'mutation',
    name: 'job.submit',
    id: 'submit',
    select: ['id'],
  } satisfies FateOperation;
  expect(await rpc(page.request, { ...submit, input: { label: 'Test' } })).toMatchObject({
    ok: false,
    error: { code: 'UNAUTHORIZED' },
  });
  await signup(page.request);
  expect(await rpc(page.request, { ...submit, input: { label: ' ' } })).toMatchObject({
    ok: false,
    error: { code: 'VALIDATION_ERROR' },
  });
  await page.goto('/jobs');
  await page.getByLabel('Job label').fill('Browser test');
  await page.getByRole('button', { name: 'Submit job' }).click();
  await expect(page.getByRole('status')).toHaveText('Completed: Browser test', { timeout: 25000 });
});

test('legacy delivery, redelivery and owner-scoped reads', async ({ page, request }) => {
  const owner = await signup(page.request);
  await signup(request);
  const id = crypto.randomUUID();
  const token = (await readFile('.void/dev-trigger-token', 'utf8')).trim();
  const deliver = async (body: unknown) => {
    const result = await page.request.post('/__void/queue', {
      headers: { 'x-void-dev-trigger': token },
      data: {
        queue: 'jobs',
        messages: [{ id, timestamp: Date.now(), body, attempts: 1 }],
      },
    });
    expect(result.ok()).toBeTruthy();
  };
  await deliver({ id, owner, label: 'Legacy' });
  await deliver({ id, owner, label: 'Legacy', version: 1 });
  const read = {
    kind: 'byId',
    type: 'CompletedJob',
    id: 'read',
    ids: [id],
    select: ['id', 'label'],
  } satisfies FateOperation;
  expect(await rpc(page.request, read)).toMatchObject({
    ok: true,
    data: [{ id, label: 'Legacy' }],
  });
  const foreign = await rpc(request, read);
  expect(foreign.ok).toBe(true);
  expect(foreign.data.filter(Boolean)).toEqual([]);
  const list = {
    kind: 'list',
    name: 'completedJobs',
    id: 'list',
    select: ['id', 'label'],
  } satisfies FateOperation;
  const own = await rpc(page.request, list);
  expect(own.data.items.map((item: { node: { id: string } }) => item.node.id)).toEqual([id]);
  const other = await rpc(request, list);
  expect(other.data.items).toEqual([]);
});
