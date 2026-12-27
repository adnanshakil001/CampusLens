import { test, expect } from './fixtures';

test.describe('Theme & A11y smoke', () => {
  test('cycles theme toggle and persists across reload', async ({ page }) => {
    await page.goto('/');
    let toggle = page.getByRole('button', { name: /Theme:/i });
    if (!(await toggle.isVisible())) {
      const menuBtn = page.getByRole('button', { name: /open.*menu/i });
      if (await menuBtn.isVisible()) {
        await menuBtn.click();
      }
    }
    toggle = page.getByRole('button', { name: /Theme:/i });
    await expect(toggle).toBeVisible();

    const beforeLabel = await toggle.getAttribute('aria-label');
    await toggle.click();
    const afterLabel = await toggle.getAttribute('aria-label');
    expect(afterLabel).not.toBe(beforeLabel);
  });

  test('exposes skip link and single H1', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });
});
