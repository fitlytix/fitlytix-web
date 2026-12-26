// Emails sit in inboxes for years: everything they show and link to has to be on the site, in a form every mail program can read.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { EMAILS } from '../src/emails.ts';
import { ORIGIN } from '../src/facts.ts';
import { breaks } from './help.ts';

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'desktop', 'once is enough'); }); // eslint-disable-line no-empty-pattern
const read = (file: string): string => readFileSync(`emails/${file}.html`, 'utf8');

for (const { file } of EMAILS) {
  test(`${file}: what it needs is on the site, and any mail program can show it`, async ({ page, request, baseURL }) => {
    const html = read(file);
    for (const [, what, address] of html.matchAll(/(href|src)="(https:\/\/fitlytix\.in[^"]*)"/g)) {
      const { pathname } = new URL(address);
      expect((await request.get(pathname)).status(), pathname).toBe(200);
      if (what === 'src') expect(pathname).toMatch(/\.(png|jpg)$/);
    }
    expect(html).not.toMatch(/<(script|style|link|form|svg|picture)\b|var\(|display:\s*(flex|grid)|\?v=/);
    expect(html.length).toBeLessThan(100_000); // Gmail cuts off the rest

    await page.route(`${ORIGIN}/**`, async (route) => { await route.fulfill({ response: await route.fetch({ url: `${baseURL}${new URL(route.request().url()).pathname}` }) }); });
    for (const width of [320, 390, 700]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/emails/${file}.html`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `at ${width}`).toBe(0);
      expect(await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
    }
    expect(await breaks(page, undefined, ['color-contrast', 'image-alt', 'link-name'])).toEqual([]);
  });
}

test('invite and reset links open our page, so that only a person can use them up', () => {
  expect(read('invite')).toContain(`href="${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=invite"`);
  expect(read('recovery')).toContain(`href="${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=recovery"`);
  expect(read('confirm-signup')).toContain('href="{{ .ConfirmationURL }}"');
});
