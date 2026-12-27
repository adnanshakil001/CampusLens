import { test, expect } from './fixtures';

test.describe('Dashboard & Auth', () => {
  test('redirects unauthenticated /dashboard visit to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 8000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('renders signup page cleanly', async ({ page }) => {
    await page.goto('/auth/signup');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
