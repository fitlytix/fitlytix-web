// The things people can touch.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from '../src/looks.ts';
import { breaks } from './help.ts';
import { standIn } from './supabase.ts';

const calm = (page: Page): Promise<void> => page.emulateMedia({ reducedMotion: 'reduce' });
const phoneOnly = (name: string): void => test.skip(name === 'desktop', 'phones only');
const desktopOnly = (name: string): void => test.skip(name !== 'desktop', 'once is enough');

test.describe('getting around', () => {
  test('the menu opens, holds the keyboard, and closes', async ({ page }, info) => {
    phoneOnly(info.project.name);
    await calm(page);
    await page.goto('/pricing/');
    const open = page.getByRole('button', { name: 'Menu', exact: true }), menu = page.getByRole('dialog', { name: 'Menu' });
    await open.tap();
    await expect(menu).toBeVisible();
    expect(await breaks(page, '#menu')).toEqual([]);
    await expect(menu.getByRole('link', { name: 'Pricing' })).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await open.tap();
    await menu.getByRole('button', { name: 'Close menu' }).tap();
    await expect(menu).toBeHidden();
    await open.tap();
    await menu.getByRole('link', { name: 'Trainers' }).tap();
    await expect(page).toHaveURL('/for-trainers/');
  });

  test('the first Tab offers to skip the menu', async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to the page' })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Skip to the page' })).toBeInViewport();
  });

  test('a message that appears is read out, and isn’t drawn as something to press', async ({ page }) => {
    await standIn(page);
    await page.goto('/forgot-password/');
    await page.getByLabel('Email').fill('member@example.com');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-sent]')).toBeFocused();
    await expect(page.locator('[data-sent]')).toHaveCSS('outline-style', 'none');
  });

  test('every page can be reached from the front page', async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.goto('/');
    const links = await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
    for (const path of ['/for-gyms/', '/for-trainers/', '/for-members/', '/features/', '/pricing/', '/demo/', '/faq/', '/support/', '/sign-in/', '/forgot-password/', '/privacy/', '/terms/', '/delete-account/']) expect(links).toContain(path);
  });
});

test.describe('handing members over', () => {
  for (const path of ['/', '/for-gyms/']) {
    test(`moves all five, and can start again, on ${path}`, async ({ page }) => {
      await calm(page);
      await page.goto(path);
      const hand = page.locator('[data-hand]');
      await hand.getByRole('radio', { name: /Divya Ramesh/ }).check();
      await hand.getByRole('button', { name: 'Hand over 5 members' }).click();
      await expect(hand.locator('.who-one', { hasText: 'Divya Ramesh' }).locator('[data-member]')).toHaveCount(5);
      await expect(hand.getByText('11 members')).toBeVisible();
      await expect(hand.getByText('Nobody is left behind.')).toBeVisible();
      await expect(hand.locator('[data-hand-done]')).toBeFocused();
      expect(await breaks(page, '[data-hand]')).toEqual([]);
      await hand.getByRole('button', { name: 'Start again' }).click();
      await expect(hand.locator('.hand-from [data-member]')).toHaveCount(5);
      await expect(hand.getByText('6 members')).toBeVisible();
      await expect(hand.getByRole('button', { name: 'Hand over 5 members' })).toBeFocused();
    });
  }
});

test.describe('logging a set', () => {
  test('counts sets, starts the rest, and sums up what was done', async ({ page }) => {
    await calm(page);
    await page.goto('/for-trainers/');
    const train = page.locator('[data-train]');
    await train.getByRole('button', { name: 'Finish' }).click();
    await expect(train.locator('[data-say]')).toHaveText('Tick a set first.');
    await train.getByRole('button', { name: '2.5 kilograms more' }).click();
    for (const n of [1, 2, 3, 4]) await train.getByRole('button', { name: `Set ${n} done` }).click();
    await expect(train.getByText('4 of 4 sets')).toBeVisible();
    await train.getByRole('button', { name: 'Finish' }).click();
    await expect(train.locator('[data-sum]')).toHaveText('Bench Press, 4 × 6 at 70 kg. That’s 2.5 kg more than last Monday.');
    expect(await breaks(page, '[data-train]')).toEqual([]);
    await train.getByRole('button', { name: 'Do it again' }).click();
    await expect(train.getByText('0 of 4 sets')).toBeVisible();
    await expect(train.locator('[data-weight]')).toHaveText('67.5');
  });

  test('rests for two minutes', async ({ page }) => {
    await page.clock.install();
    await page.goto('/for-trainers/');
    const train = page.locator('[data-train]');
    await train.getByRole('button', { name: 'Set 1 done' }).click();
    await expect(train.locator('[data-clock]')).toHaveText('2:00');
    await page.clock.runFor(45_000);
    await expect(train.locator('[data-clock]')).toHaveText('1:15');
    await page.clock.runFor(76_000);
    await expect(train.locator('[data-rest]')).toBeHidden();
    await expect(train.locator('[data-say]')).toHaveText('Rest is over.');
  });
});

test.describe('what it costs', () => {
  for (const [trainers, sites, plan, price, preset] of [[1, false, 'Studio', '₹999', 'small'], [2, false, 'Studio', '₹999', 'small'], [3, false, 'Gym', '₹2,499', 'gym'], [10, false, 'Gym', '₹2,499', 'gym'], [11, false, 'Let’s talk', '10+', 'large'], [4, true, 'Multi site', '₹1,999', 'multi']] as const) {
    test(`${trainers} trainers${sites ? ', several locations' : ''}: ${plan}`, async ({ page }) => {
      await page.goto('/pricing/');
      const picker = page.locator('[data-picker]');
      await picker.getByRole('slider').fill(String(trainers));
      if (sites) await picker.getByRole('checkbox').check();
      await expect(picker.locator('.plan:visible')).toHaveCount(1);
      await expect(picker.getByRole('heading', { name: plan })).toBeVisible();
      await expect(picker.locator('.plan:visible .price')).toContainText(price);
      await expect(picker.locator('.plan:visible').getByRole('link')).toHaveAttribute('href', `/demo/?trainers=${preset}`);
    });
  }
});

test.describe('the front page', () => {
  test('tells you about the bar you touch', async ({ page }, info) => {
    desktopOnly(info.project.name);
    await calm(page);
    await page.goto('/');
    const month = page.locator('.month'), tip = page.locator('.month-tip');
    await month.scrollIntoViewIfNeeded();
    const box = await month.boundingBox();
    if (!box) throw new Error('The month isn’t there');
    // From the first bar to the last one that isn’t behind a phone: the words above them mustn’t be in the way.
    for (const across of [0.03, 0.15, 0.3, 0.45, 0.55, 0.97]) {
      await page.mouse.move(box.x + box.width * across, box.y - 200);
      await expect(tip).toBeHidden();
      await page.mouse.move(box.x + box.width * across, box.y + box.height - 12);
      await expect(tip).toBeVisible();
      await expect(tip).toContainText(/ Dec, .* min\. (Done|Missed|Booked)\./);
    }
  });

  test('the evening moves along with its buttons', async ({ page }, info) => {
    desktopOnly(info.project.name);
    await calm(page);
    await page.goto('/');
    const later = page.getByRole('button', { name: 'Later' }), earlier = page.getByRole('button', { name: 'Earlier' }), reel = page.locator('.reel');
    await expect(earlier).toBeDisabled();
    await later.click();
    await expect.poll(() => reel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await expect(earlier).toBeEnabled();
  });

  for (const look of LOOKS) {
    test(`can be read in ${look.name}`, async ({ page }, info) => {
      desktopOnly(info.project.name);
      await calm(page);
      await page.goto('/');
      await page.locator(`[name=look][value="${look.id}"]`).check({ force: true });
      await page.waitForTimeout(250);
      expect(await breaks(page)).toEqual([]);
      // And it is only for this visit to this page.
      await page.goto('/pricing/');
      expect(await page.evaluate(() => document.documentElement.getAttribute('style') ?? '')).toBe('');
    });
  }
});

test.describe('the body', () => {
  const live = (page: Page): Locator => page.locator('[data-stage].is-live');
  test('nothing of it is fetched until somebody asks', async ({ page }) => {
    const fetched: string[] = [];
    page.on('request', (r) => { if (/body\.(js|bin)|relief/.test(r.url())) fetched.push(r.url()); });
    await page.goto('/');
    await page.locator('#body').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(fetched).toEqual([]);
  });

  test('comes alive, lights the muscle you pick and shows its exercises', async ({ page }) => {
    test.setTimeout(60_000);
    await calm(page);
    await page.goto('/');
    await page.getByRole('radio', { name: 'Lats' }).check({ force: true });
    await expect(page.locator('[data-muscle]')).toContainText('Latissimus dorsi');
    await expect(live(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: 'Turn round' })).toBeVisible();
    await page.getByRole('radio', { name: 'Deep' }).check({ force: true });
    await expect(page.locator('[data-muscle]')).toContainText('Touch a muscle');
    expect(await breaks(page, '#body')).toEqual([]);
  });

  test('stays a picture, and says so, when it can’t be drawn', async ({ page }) => {
    await page.route('**/body.bin*', (r) => r.abort());
    await page.goto('/');
    await page.locator('[data-wake]').click();
    await expect(page.locator('[data-wake-label]')).toHaveText('It didn’t load. Try again');
    await expect(page.locator('.stage picture')).toBeVisible();
    await page.getByRole('radio', { name: 'Quads' }).check({ force: true });
    await expect(page.locator('[data-muscle]')).toContainText('Quads');
  });
});

test.describe('finding things', () => {
  test('searches questions, and one person’s questions', async ({ page }) => {
    await page.goto('/faq/');
    const all = await page.locator('[data-item]:visible').count();
    await page.getByRole('searchbox').fill('refund');
    const few = await page.locator('[data-item]:visible').count();
    expect(few).toBeLessThan(all);
    await page.getByRole('searchbox').fill('zebra');
    await expect(page.locator('[data-nothing]')).toBeVisible();
    await expect(page.locator('[data-item]:visible')).toHaveCount(0);
  });

  test('searches features, and one person’s features', async ({ page }) => {
    await page.goto('/features/');
    const all = await page.locator('[data-item]:visible').count();
    await page.getByRole('radio', { name: 'Members' }).check({ force: true });
    const theirs = await page.locator('[data-item]:visible').count();
    expect(theirs).toBeGreaterThan(5);
    expect(theirs).toBeLessThan(all);
    await page.getByRole('searchbox').fill('idli');
    await page.getByRole('radio', { name: 'Everyone' }).check({ force: true });
    await expect(page.locator('[data-item]:visible')).toHaveCount(1);
  });

  test('a link to one answer opens it', async ({ page }) => {
    await page.goto('/support/#invite');
    await expect(page.locator('#invite')).toHaveAttribute('open', '');
    await expect(page.locator('#invite')).toBeInViewport();
  });
});
