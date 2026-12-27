import { test, expect } from './fixtures';

test.describe('College directory', () => {
  test('loads colleges, searches, and shows compare dock', async ({ page }) => {
    await page.goto('/colleges');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: /search colleges/i })).toBeVisible();

    const searchInput = page.getByRole('searchbox', { name: /search colleges/i });
    await searchInput.fill('BITS');
    await expect(page).toHaveURL(/search=BITS/, { timeout: 5000 });
    await expect(page.getByText('BITS Pilani').first()).toBeVisible();

    const compareBtn = page.getByRole('button', { name: /compare/i }).first();
    if (await compareBtn.isVisible()) {
      await compareBtn.click();
      await expect(page.locator('a[href^="/compare?ids="]').first()).toBeVisible();
    }
  });
});
