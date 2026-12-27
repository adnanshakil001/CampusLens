import { test, expect } from './fixtures';

test.describe('Home page', () => {
  test('renders hero tabs with Check my rank default and no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const rankTab = page.getByRole('tab', { name: 'Check my rank' });
    const searchTab = page.getByRole('tab', { name: 'Find a college' });
    await expect(rankTab).toHaveAttribute('aria-selected', 'true');
    await expect(searchTab).toBeVisible();

    await expect(page.locator('#methodology')).toBeAttached();

    await searchTab.click();
    await expect(searchTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#tabpanel-search')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('QuickRankCheck submits mocked prediction and shows Safe/Target/Reach', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabpanel-rank input[type="number"], #tabpanel-rank input[inputmode="numeric"], #tabpanel-rank input').first().fill('2500');
    await page.locator('#tabpanel-rank button[type="submit"]').click();

    await expect(page.locator('#tabpanel-rank')).toContainText(/Safe|Target|Reach/i);
    await expect(page.locator('#tabpanel-rank a[href*="/predictor"]').first()).toBeVisible();
  });
});
