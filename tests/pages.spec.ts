// What has to be true of every page, on every screen.
import { createHash } from 'node:crypto';
import { statSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ORIGIN } from '../src/facts.ts';
import { PAGES } from '../src/pages/all.ts';
import { breaks, reach, seeAll } from './help.ts';
import { standIn } from './supabase.ts';

const sideways = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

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
      // The foot of the page is drawn over the part above it, never under.
      expect(await page.evaluate(() => { const f = document.querySelector('.foot'); if (!f) return true; f.scrollIntoView({ block: 'end', behavior: 'instant' }); return f.contains(document.elementFromPoint(innerWidth / 2, Math.max(100, f.getBoundingClientRect().top + 3))); })).toBe(true);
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
      expect(find(/property="og:image" content="([^"]+)"/)).toBe(`${ORIGIN}/assets/share.jpg`);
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

// Safari's engine in Docker says it has a graphics card and then draws the little gym in software, which holds up everything else.
const noGym = (page: Page): Promise<unknown> => page.route('**/gym.js*', (r) => r.abort());

// On a fresh visit the parts far down are laid out a moment later (the end of base.css), which must not throw anybody off.
test('links into a page land on the part they name', async ({ page }) => {
  await noGym(page);
  const top = (id: string): Promise<number> => page.evaluate((i) => Math.abs((document.getElementById(i)?.getBoundingClientRect().top ?? 9999) - 92), id);
  for (const link of ['/#who', '/#leaves', '/#body', '/#colours', '/for-gyms/#leaving', '/for-gyms/#who-sees-what', '/for-gyms/#data', '/for-trainers/#try', '/for-members/#join']) {
    const [path, id] = link.split('#');
    await page.goto('about:blank');
    await page.goto(link);
    await expect.poll(() => top(id), { message: link }).toBeLessThan(4);
    // A link on the page itself, pressed as soon as it's there.
    await page.goto('about:blank');
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.evaluate((i) => { const a = document.createElement('a'); a.href = `#${i}`; document.body.append(a); a.click(); }, id);
    await expect.poll(() => top(id), { message: `${link} from the top` }).toBeLessThan(4);
  }
});

test('opening the menu leaves the page where it is', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 900, 'The menu button is for phones');
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.waitForTimeout(2300); // longer than a link takes to get anywhere
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the whole page is laid out soon after it opens', async ({ page }) => {
  await noGym(page);
  for (const path of ['/', '/for-gyms/', '/pricing/']) {
    await page.goto('about:blank');
    await page.goto(path);
    await expect(page.locator('html')).not.toHaveClass(/fresh/);
    expect(await page.locator('main > section').evaluateAll((all) => all.filter((s) => getComputedStyle(s).contentVisibility === 'auto').length)).toBe(0);
  }
});

// The words are there before their font is. What stands in for it (the top of base.css) is just as wide, so nobody loses their place.
test('headlines keep their lines when the font arrives', async ({ page }, info) => {
  test.setTimeout(60_000);
  await noGym(page);
  const widths = info.project.name === 'desktop' ? [1024, 1280, 1366, 1440, 1536, 1920] : [360, 375, 390, 402, 412, 430], jumps: string[] = [];
  const heights = async (): Promise<number[]> => {
    const all: number[] = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      all.push(await page.evaluate(async (w) => {
        const frame = (): Promise<unknown> => new Promise((r) => { requestAnimationFrame(r); });
        do await frame(); while (!matchMedia(`(width: ${w}px)`).matches);
        await frame();
        return Math.round((document.querySelector('h1') as Element).getBoundingClientRect().height);
      }, width));
    }
    return all;
  };
  for (const { path } of PAGES) {
    let arrive = (): void => undefined;
    const late = new Promise<void>((r) => { arrive = r; });
    await page.route('**/*.woff2', async (r) => { await late; await r.continue(); });
    await page.goto(reach(path), { waitUntil: 'domcontentloaded' });
    const before = await heights();
    test.skip(!await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Stand-in') && f.status === 'loaded')), 'this machine has none of the fonts that stand in');
    arrive();
    await page.evaluate(() => document.fonts.ready);
    const after = await heights();
    widths.forEach((w, i) => { if (Math.abs(after[i] - before[i]) > 2) jumps.push(`${path} at ${w}: ${before[i]} → ${after[i]}`); });
    await page.unroute('**/*.woff2');
  }
  expect(jumps).toEqual([]);
});

test('the picture beside a shared link is one WhatsApp will show', async ({ page }) => {
  await page.goto('/404.html');
  expect(await page.evaluate(async () => { const i = new Image(); i.src = '/assets/share.jpg'; await i.decode(); return [i.naturalWidth, i.naturalHeight]; })).toEqual([1200, 630]);
  expect(statSync('assets/share.jpg').size).toBeLessThan(300_000); // it leaves out bigger ones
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
