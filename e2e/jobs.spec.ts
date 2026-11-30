import { expect, test } from '@playwright/test';

test('a signed-in user submits a job and reads the persisted result', async ({ page, baseURL }) => {
  const api = page.request;
  expect((await api.post('/api/jobs', { data: { label: 'test' } })).status()).toBe(401);
  const signup = await api.post('/api/auth/sign-up/email', {
    headers: { origin: baseURL ?? 'http://localhost:6101' },
    data: {
      name: 'Queue tester',
      email: `tester-${crypto.randomUUID()}@example.test`,
      password: crypto.randomUUID(),
    },
  });
  expect(signup.ok(), await signup.text()).toBeTruthy();
  expect((await api.post('/api/jobs', { data: { label: ' ' } })).status()).toBe(400);
  await page.goto('/jobs');
  await page.getByLabel('Job label').fill('Browser test');
  await page.getByRole('button', { name: 'Submit job' }).click();
  await expect(page.getByRole('status')).toHaveText('Completed: Browser test', { timeout: 25000 });
});
