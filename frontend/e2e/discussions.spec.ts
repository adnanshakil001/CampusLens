import { test, expect } from './fixtures';

test.describe('Discussions', () => {
  test('renders discussion list and navigates to thread detail', async ({ page }) => {
    await page.goto('/discussions');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('How are placements at NIT Trichy CSE?')).toBeVisible();

    await page.getByText('How are placements at NIT Trichy CSE?').click();
    await expect(page).toHaveURL(/\/discussions\/1/);
    await expect(page.getByText('Strong median packages and active coding culture.')).toBeVisible();
  });
});
