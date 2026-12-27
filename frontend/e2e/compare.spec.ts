import { test, expect } from './fixtures';

test.describe('Compare matrix', () => {
  test('shows empty state and loads comparison from ?ids=', async ({ page }) => {
    await page.goto('/compare');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/compare?ids=1,2,3');
    await expect(page.getByText('Indian Institute of Technology Bombay').first()).toBeVisible();
    await expect(page.getByText('BITS Pilani').first()).toBeVisible();
    await expect(page.getByText('National Institute of Technology Trichy').first()).toBeVisible();
  });
});
