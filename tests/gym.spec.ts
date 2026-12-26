// The little gym in 3D. Browsers under test draw without a graphics card, and there it stays a picture on purpose (site.spec.ts has that).
// So this opens a browser of its own with the card switched on. Where there is no card, or it is busy, there is nothing to test.
import { chromium, expect, test } from '@playwright/test';
import { ALL, QUIET } from '../src/quiet.ts';

test('moves, brings people back in, and changes colour', async ({ baseURL }, info) => {
  test.skip(info.project.name !== 'desktop' || process.platform !== 'win32', 'Windows with a graphics card only');
  test.setTimeout(90_000);
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, baseURL }), said: string[] = [];
    page.on('pageerror', (e) => said.push(e.message));
    await page.goto('/');
    const gym = page.locator('[data-gym]'), count = gym.locator('[data-gym-count]');
    const live = await page.waitForSelector('[data-gym].is-live', { timeout: 20_000 }).then(() => true, () => false);
    test.skip(!live, 'the graphics card is missing or busy');

    for (const [i, { name }] of QUIET.entries()) {
      const tag = gym.locator(`[data-call="${name}"]`), from = await tag.boundingBox();
      await tag.click();
      await expect(count).toHaveText(String(ALL - QUIET.length + i + 1), { timeout: 25_000 });
      await expect(tag).toContainText('is back');
      expect(await tag.boundingBox(), `${name} walked in, and the tag came along`).not.toEqual(from);
    }
    await page.locator('.swatches [data-wear=court]').click();
    await expect(page.locator('html')).toHaveAttribute('data-look', 'court');
    await expect(gym).toHaveClass(/is-live/);
    // Something is drawn: an empty canvas is one flat colour.
    await page.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); });
    await page.waitForTimeout(600);
    const { default: sharp } = await import('sharp'); // only here: the machine that runs the iPhone tests doesn't have it
    const { channels } = await sharp(await page.locator('.gym-box').screenshot()).stats();
    expect(Math.max(...channels.map((c) => c.stdev))).toBeGreaterThan(20);
    await gym.getByRole('button', { name: 'Play it again' }).click();
    await expect(count).toHaveText(String(ALL - QUIET.length));
    expect(said).toEqual([]);
  } finally { await browser.close(); }
});
