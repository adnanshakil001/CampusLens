import { test, expect } from './fixtures';

test.describe('College detail', () => {
  test('renders college profile and switches tabs synced to ?tab=', async ({ page }) => {
    await page.goto('/colleges/iit-bombay');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Indian Institute of Technology Bombay');

    // Plan §3.3: no dead-end Start application CTA
    await expect(page.getByRole('button', { name: /start application/i })).toHaveCount(0);

    const coursesTab = page.getByRole('tab', { name: /courses/i });
    if (await coursesTab.isVisible()) {
      await coursesTab.click();
      await expect(page).toHaveURL(/tab=courses/);
    }

    await expect(page.locator('a[href^="/compare?ids="]').first()).toBeVisible();
  });
});
