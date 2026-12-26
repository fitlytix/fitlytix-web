import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/** Pages people reach from an email need the part of the address that comes with it. */
export const reach = (path: string): string => (path === '/confirm-deletion/' ? `${path}?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=c%3A42` : path === '/account-deleted/' ? `${path}?status=done` : path);

/** To the end of the page and back, stopping at each picture until it's there, so that everything that waits to be seen has been. */
export const seeAll = async (page: Page): Promise<void> => {
  await page.evaluate(async () => {
    const wait = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo({ top: y, behavior: 'instant' }); await wait(30); }
    for (const picture of document.images) {
      if (!picture.checkVisibility() || (picture.complete && picture.naturalWidth)) continue;
      picture.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      for (let tries = 0; tries < 60 && !(picture.complete && picture.naturalWidth); tries++) await wait(50);
    }
    for (const reel of document.querySelectorAll('.reel')) reel.scrollLeft = 0;
    scrollTo({ top: 0, behavior: 'instant' });
  });
};
/** What stops somebody using the page, or one part of it: WCAG 2.2 AA and what axe recommends on top, or only the rules you name. */
export const breaks = async (page: Page, inside?: string, only?: string[]): Promise<string[]> => {
  await page.waitForFunction(() => !document.documentElement.classList.contains('fresh')); // all of it is there (src/client/site.ts)
  const axe = new AxeBuilder({ page });
  if (only) axe.withRules(only);
  else axe.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']);
  if (inside) axe.include(inside);
  const { violations } = await axe.analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? ''}`));
};
