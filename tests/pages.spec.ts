// What has to be true of every page, on every screen.
import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { ORIGIN } from '../src/facts.ts';
import { PAGES } from '../src/pages/all.ts';
import { breaks, seeAll } from './help.ts';
import { standIn } from './supabase.ts';

const sideways = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Pages people reach from an email need the part of the address that comes with it. */
const reach = (path: string): string => (path === '/confirm-deletion/' ? `${path}?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=c%3A42` : path === '/account-deleted/' ? `${path}?status=done` : path);

for (const p of PAGES) {
  test.describe(p.path, () => {
    test('opens cleanly, fits the screen and can be used by everyone', async ({ page }) => {
      const said: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(m.text()); });
      page.on('pageerror', (e) => said.push(e.message));
      page.on('requestfailed', (r) => said.push(`${r.url()} ${r.failure()?.errorText}`));
      page.on('response', (r) => { if (r.status() >= 400) said.push(`${r.status()} ${r.url()}`); });
      const seen = await standIn(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(reach(p.path));
      // Answers are folded away, and have to be readable too.
      await page.evaluate(() => { for (const d of document.querySelectorAll('main details')) (d as HTMLDetailsElement).open = true; });
      await seeAll(page);

      await expect(page.locator('h1:visible')).toHaveCount(1);
      expect(await sideways(page)).toBe(0);
      await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => i.checkVisibility() && !(i.complete && i.naturalWidth)).map((i) => i.currentSrc || i.src))).toEqual([]);
      expect(await breaks(page)).toEqual([]);
      expect(seen.outside).toEqual([]);
      expect(seen.calls).toEqual([]);
      expect(said).toEqual([]);
    });

    test('can be read by a search engine', async ({ request }) => {
      const answer = await request.get(p.path), html = await answer.text();
      const find = (pattern: RegExp): string | undefined => pattern.exec(html)?.[1];
      expect(answer.status()).toBe(200);
      expect(html).toContain('<html lang="en-IN">');
      expect(html).toContain('http-equiv="Content-Security-Policy"');
      expect(html.match(/<h1/g)?.length ?? 0).toBeGreaterThan(0);
      if (p.kind === 'account' || p.path === '/404.html') {
        expect(html).toContain('name="robots" content="noindex, nofollow"');
        expect(html).toContain('name="referrer" content="no-referrer"');
        return;
      }
      expect(p.title.length).toBeLessThanOrEqual(65);
      expect(p.description.length).toBeGreaterThanOrEqual(70);
      expect(p.description.length).toBeLessThanOrEqual(165);
      expect(find(/rel="canonical" href="([^"]+)"/)).toBe(ORIGIN + p.path);
      expect(find(/property="og:image" content="([^"]+)"/)).toBe(`${ORIGIN}/assets/og-image.png`);
      expect(html.match(/<h1/g)).toHaveLength(1);
      for (const [, data] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) expect(() => JSON.parse(data) as unknown).not.toThrow();
    });
  });
}

test('no two pages have the same title or description', () => {
  for (const what of ['title', 'description'] as const) expect(new Set(PAGES.map((p) => p[what])).size).toBe(PAGES.length);
});

test('nothing runs off the side at any width', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the width is set here');
  test.setTimeout(60_000);
  const wide: string[] = [];
  for (const p of PAGES) {
    await page.goto(reach(p.path));
    for (const width of [320, 360, 600, 768, 899, 900, 1024, 1121, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const over = await sideways(page);
      if (over > 0) wide.push(`${p.path} at ${width}: ${over}px`);
      // A table can scroll inside its own box, and then nobody knows there is another column.
      const hidden = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('table')].map((t) => t.scrollWidth - (t.parentElement?.clientWidth ?? 0))));
      if (hidden > 0) wide.push(`${p.path} at ${width}: a table hides ${hidden}px`);
    }
  }
  expect(wide).toEqual([]);
});

test('addresses the old site, the app and our emails use still work', async ({ request }) => {
  const old = ['/', '/#who', '/features/', '/for-gyms/', '/pricing/', '/demo/', '/faq/', ...['getting-started', 'pricing', 'owners', 'trainers', 'clients', 'data', 'account', 'help'].map((id) => `/faq/#${id}`), '/support/', '/privacy/', '/terms/',
    '/delete-account/', '/welcome/', '/forgot-password/', '/link-expired/', '/confirm-deletion/', '/account-deleted/', '/assets/logo.png', '/assets/logo-email.png', '/logo.png', '/favicon.svg', '/favicon.png', '/apple-touch-icon.png', '/assets/og-image.png', '/robots.txt', '/sitemap.xml'];
  for (const address of old) {
    const [path, id] = address.split('#'), answer = await request.get(path);
    expect(answer.status(), address).toBe(200);
    if (id) expect(await answer.text(), address).toContain(` id="${id}"`);
  }
  expect((await request.get('/nothing-here/')).status()).toBe(404);
});

// The privacy policy and terms are legal documents. If their wording is meant to change, so is this.
for (const [name, version, fingerprint] of [['privacy', 'Version 1.1', 'ddf72ffcec3a3fec'], ['terms', 'Version 1.1', '5fb18aca27ca0eba']]) {
  test(`the wording of ${name} is ${version}, word for word`, async ({ page }) => {
    await page.goto(`/${name}/`);
    await expect(page.getByText(`${version} · Effective 1 January 2027`)).toBeVisible();
    const text = await page.locator('article.prose').evaluate((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim());
    expect(createHash('sha256').update(text).digest('hex').slice(0, 16)).toBe(fingerprint);
  });
}

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  for (const p of PAGES.filter((x) => x.kind !== 'account')) {
    test(`${p.path} can still be read and left`, async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'All pages' })).toBeVisible();
      // Nothing is offered that wouldn't work.
      await expect(page.locator('[data-needs-script]:visible')).toHaveCount(0);
    });
  }
  test('forms say why they can’t be sent', async ({ page }) => {
    for (const path of ['/demo/', '/delete-account/', '/forgot-password/', '/welcome/', '/confirm-deletion/']) {
      await page.goto(path);
      await expect(page.getByText(/needs JavaScript/).first(), path).toBeVisible();
    }
  });
  test('all three plans are shown', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.plan:visible')).toHaveCount(3);
  });
});
