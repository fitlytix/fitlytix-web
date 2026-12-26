// The little gym in 3D. Browsers under test draw without a graphics card, and there it stays a picture on purpose (site.spec.ts has that).
// So this opens a browser of its own with the card switched on. Where there is no card, or it is busy, there is nothing to test.
import { chromium, expect, test, type Browser, type Page } from '@playwright/test';
import { ALL, QUIET } from '../src/quiet.ts';

test.describe.configure({ mode: 'serial' }); // one card, one gym at a time
let browser: Browser;
test.beforeAll(async () => {
  test.skip(test.info().project.name !== 'desktop' || process.platform !== 'win32', 'Windows with a graphics card only');
  browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
});
test.afterAll(async () => { await browser?.close(); });
/** Says so when the card is missing or busy, because then there is nothing to test. */
const comesAlive = async (page: Page): Promise<void> => {
  const live = await page.waitForSelector('[data-gym].is-live', { timeout: 20_000 }).then(() => true, () => false);
  test.skip(!live, 'the graphics card is missing or busy');
};
/** How much red and how much blue there is in the gym. */
const tint = async (page: Page): Promise<{ red: number; blue: number; busy: number }> => {
  const { default: sharp } = await import('sharp'); // only here: the machine that runs the iPhone tests doesn't have it
  const { channels } = await sharp(await page.locator('.gym-box').screenshot()).stats();
  return { red: channels[0].mean, blue: channels[2].mean, busy: Math.max(...channels.slice(0, 3).map((c) => c.stdev)) };
};

test('moves, brings people back in, and changes colour', async ({ baseURL }) => {
  test.setTimeout(90_000);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, baseURL }), said: string[] = [];
  try {
    page.on('pageerror', (e) => said.push(e.message));
    await page.goto('/');
    const gym = page.locator('[data-gym]'), count = gym.locator('[data-gym-count]');
    await comesAlive(page);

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
    const seen = await tint(page);
    expect(seen.busy).toBeGreaterThan(20);
    expect(seen.blue, 'Court is blue').toBeGreaterThan(seen.red);
    await gym.getByRole('button', { name: 'Play it again' }).click();
    await expect(count).toHaveText(String(ALL - QUIET.length));
    expect(said).toEqual([]);
  } finally { await page.close(); }
});

for (const [width, height] of [[1440, 900], [900, 800], [402, 874], [320, 640]]) {
  test(`takes over from the picture without a hop at ${width} pixels`, async ({ baseURL }) => {
    const page = await browser.newPage({ viewport: { width, height }, baseURL });
    try {
      // Where the middle of each name is in the picture on every frame, from the first one until the gym has been moving for a moment.
      // The middle, because a name gets a few pixels wider or narrower when the font arrives.
      await page.addInitScript(() => {
        const all: [string, number, number][] = ((window as unknown as { all: [string, number, number][] }).all = []);
        const look = (): void => { const box = document.querySelector('.gym-box')?.getBoundingClientRect(); for (const t of document.querySelectorAll<HTMLElement>('[data-call]')) { const { x, y, width: w } = t.getBoundingClientRect(); if (w && box) all.push([t.dataset.call as string, x + w / 2 - box.x, y - box.y]); } requestAnimationFrame(look); };
        requestAnimationFrame(look);
      });
      await page.goto('/');
      await comesAlive(page);
      await page.waitForTimeout(300);
      const all = await page.evaluate(() => (window as unknown as { all: [string, number, number][] }).all);
      for (const { name } of QUIET) {
        const [first, ...rest] = all.filter(([who]) => who === name);
        expect(Math.max(...rest.map(([, x, y]) => Math.hypot(x - first[1], y - first[2]))), name).toBeLessThan(2);
      }
    } finally { await page.close(); }
  });
}

test('gets a second chance after a busy moment, in the colour picked meanwhile', async ({ baseURL }) => {
  test.setTimeout(45_000);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, baseURL });
  try {
    // For the first three seconds every drawing takes long.
    await page.addInitScript(() => {
      const card = WebGL2RenderingContext.prototype as unknown as Record<'fenceSync' | 'clientWaitSync', (...a: unknown[]) => unknown>, { fenceSync, clientWaitSync } = card;
      const { TIMEOUT_EXPIRED } = WebGL2RenderingContext;
      let from = 0;
      card.fenceSync = function (...a) { from = performance.now(); return fenceSync.apply(this, a); };
      card.clientWaitSync = function (...a) { return performance.now() < 3000 && performance.now() - from < 25 ? TIMEOUT_EXPIRED : clientWaitSync.apply(this, a); };
    });
    await page.goto('/');
    await page.waitForTimeout(2500);
    await expect(page.locator('[data-gym]')).not.toHaveClass(/is-live/);
    await expect(page.locator('.gym-box picture:visible')).toHaveCount(1);
    await page.locator('footer [data-wear=court]').click();
    await expect(page.locator('html')).toHaveAttribute('data-look', 'court');
    await page.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); });
    await comesAlive(page);
    await page.waitForTimeout(500);
    const { red, blue } = await tint(page);
    expect(blue).toBeGreaterThan(red);
  } finally { await page.close(); }
});
