import { test, expect } from './fixtures';

test.describe('Predictor', () => {
  test('prefills from URL params and auto-runs prediction', async ({ page }) => {
    await page.goto('/predictor?exam=JEE+Main&rank=2500&category=General&quota=AI');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Computer Science & Engineering').first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/Safe/i).first()).toBeVisible();
  });

  test('validates empty/invalid rank safely', async ({ page }) => {
    await page.goto('/predictor?exam=JEE+Main&rank=abc');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
