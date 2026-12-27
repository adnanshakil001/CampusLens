import { test, expect } from './fixtures';

test.describe('Legal pages & sitemap', () => {
  test('serves /privacy and /terms with H1 and no broken support email', async ({ page }) => {
    for (const path of ['/privacy', '/terms']) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('body')).not.toContainText('support@campuslens.in');
    }
  });

  test('serves sitemap.xml and robots.txt', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain('/privacy');
    expect(sitemapText).toContain('/terms');

    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
  });
});
