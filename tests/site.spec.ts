// The things people can touch.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from '../src/looks.ts';
import { PAGES } from '../src/pages/all.ts';
import { ALL, message, QUIET } from '../src/quiet.ts';
import { KEPT } from '../src/wear.ts';
import { breaks, reach, seeAll } from './help.ts';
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
    await menu.getByRole('link', { name: 'I’m a trainer' }).tap();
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

test.describe('the little gym', () => {
  test('brings back the two who stopped coming, with the message the app writes', async ({ page }) => {
    await calm(page);
    await page.goto('/');
    const gym = page.locator('[data-gym]'), count = gym.locator('[data-gym-count]');
    await expect(count).toHaveText(String(ALL - QUIET.length));
    for (const [i, quiet] of QUIET.entries()) {
      const tag = gym.locator(`[data-call="${quiet.name}"]`);
      await expect(tag).toContainText(`${quiet.days} days away`);
      await tag.click();
      await expect(gym.locator('[data-gym-message]')).toHaveText(message(quiet));
      await expect(count).toHaveText(String(ALL - QUIET.length + i + 1), { timeout: 20_000 });
      await expect(tag).toContainText('is back');
    }
    await expect(gym.locator('[data-gym-line]')).toHaveText('Everybody is back. That is the whole idea.');
    expect(await breaks(page, '[data-gym]')).toEqual([]);
    await gym.getByRole('button', { name: 'Play it again' }).click();
    await expect(count).toHaveText(String(ALL - QUIET.length));
    await expect(gym.locator('[data-gym-chat]')).toBeHidden();
    await expect(gym.locator(`[data-call="${QUIET[0].name}"]`)).toBeFocused();
  });

  test('never pushes the page about while somebody reads it', async ({ page }) => {
    await calm(page);
    await page.goto('/');
    const next = page.locator('#workout h2'), top = async (): Promise<number> => Math.round((await next.boundingBox())?.y ?? 0);
    // On a phone the message opens under the gym, so there it may add its own height, once.
    const before = await top(), wide = (page.viewportSize()?.width ?? 0) >= 900;
    await page.locator('[data-call]').first().click();
    await expect(page.locator('[data-gym-chat]')).toBeVisible();
    if (wide) expect(await top()).toBe(before);
    const during = await top();
    await expect(page.locator('[data-gym-count]')).toHaveText(String(ALL - 1), { timeout: 20_000 });
    expect(Math.abs((await top()) - during)).toBeLessThanOrEqual(30);
  });
});

test.describe('the colours', () => {
  const ids = LOOKS.map((l) => l.id);
  /** The pictures somebody sees, and which colour each is in. */
  const colours = (page: Page): Promise<string[]> => page.evaluate((all) => [...document.images].filter((i) => i.checkVisibility()).flatMap((i) => all.filter((id) => new RegExp(`[/-]${id}[/-]`).test(i.currentSrc || i.src))), ids);

  test('there are five, and one tap changes every phone, the gym and the body', async ({ page }) => {
    test.setTimeout(60_000);
    await calm(page);
    await page.goto('/');
    const swatch = page.locator('.swatches [data-wear]'), html = page.locator('html');
    await expect(swatch).toHaveText(['GoldTwo-tone', 'SandWhite', 'VoltTwo-tone', 'SprintDark', 'CourtTwo-tone']);
    await expect(page.getByText('30 more colours')).toBeVisible();
    for (const id of ['volt', 'court', 'sprint', 'sand']) {
      await page.locator(`.swatches [data-wear=${id}]`).click();
      await expect(html).toHaveAttribute('data-look', id);
      await expect(page.locator(`.swatches [data-wear=${id}]`)).toHaveAttribute('aria-pressed', 'true');
      await seeAll(page);
      const seen = await colours(page);
      expect(seen.length).toBeGreaterThan(12);
      expect(new Set(seen)).toEqual(new Set([id]));
      await expect(page.locator(`.stage-still .in-${id}`)).toBeVisible();
      await expect(page.locator(`.gym-box .in-${id}`)).toBeVisible();
      await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', LOOKS.find((l) => l.id === id)?.p.bg as string);
    }
  });

  test('it stays on for the next page, and for going back', async ({ page }) => {
    await calm(page);
    await page.goto('/pricing/');
    const html = page.locator('html');
    await page.locator('footer').getByRole('button', { name: 'Volt' }).click();
    await expect(html).toHaveAttribute('data-look', 'volt');
    await page.goto('/for-gyms/');
    await expect(html).toHaveAttribute('data-look', 'volt');
    await page.locator('footer').getByRole('button', { name: 'Gold' }).click();
    await expect(html).not.toHaveAttribute('data-look');
    await page.goBack();
    await expect(html).not.toHaveAttribute('data-look');
    expect(await page.evaluate((k) => localStorage.getItem(k), KEPT)).toBeNull();
  });

  test('a colour we don’t have any more is simply gold', async ({ page }) => {
    await page.addInitScript((k) => localStorage.setItem(k, 'plum'), KEPT);
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-look');
    expect(new Set(await colours(page))).toEqual(new Set(['gold']));
  });

  test('nobody downloads the pictures of colours they don’t see', async ({ page }) => {
    const wasted: string[] = [];
    page.on('request', (r) => { if (/[/-](sand|volt|sprint|court)[/-]/.test(new URL(r.url()).pathname)) wasted.push(r.url()); });
    for (const path of ['/', '/for-gyms/', '/welcome/']) { await page.goto(path); await seeAll(page); }
    expect(wasted).toEqual([]);
  });

  for (const look of LOOKS.slice(1)) {
    test(`every page can be read in ${look.name}`, async ({ page }, info) => {
      desktopOnly(info.project.name);
      test.setTimeout(120_000);
      await calm(page);
      await page.addInitScript(([k, id]) => localStorage.setItem(k, id), [KEPT, look.id]);
      const hard: string[] = [];
      for (const p of PAGES) {
        await page.goto(reach(p.path));
        await expect(page.locator('html')).toHaveAttribute('data-look', look.id);
        await page.evaluate(() => { for (const d of document.querySelectorAll('main details')) (d as HTMLDetailsElement).open = true; });
        hard.push(...(await breaks(page, undefined, ['color-contrast', 'link-in-text-block'])).map((what) => `${p.path} ${what}`));
      }
      expect(hard).toEqual([]);
    });
  }
});

test.describe('phones in a row', () => {
  test('slide on a small screen, and the dots keep up', async ({ page }, info) => {
    phoneOnly(info.project.name);
    await calm(page);
    await page.goto('/for-gyms/');
    const row = page.getByRole('list', { name: 'What to do when a trainer leaves' }), dots = page.locator('.reel-dots i');
    await row.scrollIntoViewIfNeeded();
    await expect(row).toHaveAttribute('tabindex', '0');
    await expect(dots.nth(0)).toHaveClass('on');
    await row.evaluate((el) => { el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }); });
    await expect(dots.nth(2)).toHaveClass('on');
    await expect(dots.nth(0)).not.toHaveClass('on');
  });

  test('stand side by side on a wide one, with nothing to stop at', async ({ page }, info) => {
    desktopOnly(info.project.name);
    for (const path of ['/', '/for-gyms/', '/for-trainers/']) {
      await page.goto(path);
      const row = page.locator('[data-reel]');
      await expect(row).not.toHaveAttribute('tabindex');
      expect(await row.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(2);
    }
  });
});

test.describe('handing members over', () => {
  test('moves all five, and can start again', async ({ page }) => {
    await calm(page);
    await page.goto('/');
    const hand = page.locator('[data-hand]'), theirs = hand.locator('.taker', { hasText: 'Divya Ramesh' });
    await expect(theirs).toContainText('6 members');
    await theirs.locator('label').click();
    await expect(hand.getByRole('radio', { name: /Divya Ramesh/ })).toBeChecked();
    await hand.getByRole('button', { name: 'Move all 5 members' }).click();
    await expect(theirs.locator('[data-member]')).toHaveCount(5);
    await expect(theirs).toContainText('11 members');
    await expect(hand.getByText('Nobody is left behind')).toBeVisible();
    await expect(hand.locator('[data-hand-done]')).toBeFocused();
    expect(await breaks(page, '[data-hand]')).toEqual([]);
    await hand.getByRole('button', { name: 'Start again' }).click();
    await expect(hand.locator('.hand-from [data-member]')).toHaveCount(5);
    await expect(theirs).toContainText('6 members');
    await expect(hand.getByRole('button', { name: 'Move all 5 members' })).toBeFocused();
  });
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
  for (const [trainers, sites, plan, price, preset] of [[1, false, 'Studio', '₹999', 'small'], [2, false, 'Studio', '₹999', 'small'], [3, false, 'Gym', '₹2,499', 'gym'], [10, false, 'Gym', '₹2,499', 'gym'], [11, false, 'Let’s talk', 'Just ask', 'large'], [4, true, 'Multi site', '₹1,999', 'multi']] as const) {
    test(`${trainers} trainers${sites ? ', several locations' : ''}: ${plan}`, async ({ page }) => {
      await page.goto('/pricing/');
      const picker = page.locator('[data-picker]');
      await picker.getByRole('slider').fill(String(trainers));
      if (sites) await picker.getByRole('checkbox').check();
      await expect(picker.locator('.plan:visible')).toHaveCount(1);
      await expect(picker.getByRole('heading', { name: plan })).toBeVisible();
      await expect(picker.locator('.plan:visible .price')).toContainText(price);
      await expect(picker.locator('.plan:visible').getByRole('link')).toHaveAttribute('href', `/demo/?trainers=${preset}`);
      await expect(picker.locator('.team .face.in')).toHaveCount(Math.min(10, trainers));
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

  test('comes alive, lights the muscle you pick, and changes colour with the page', async ({ page }) => {
    test.setTimeout(90_000);
    await calm(page);
    await page.goto('/');
    await page.getByRole('radio', { name: 'Lats' }).check();
    await expect(page.locator('[data-muscle]')).toContainText('Latissimus dorsi');
    await expect(live(page)).toBeVisible({ timeout: 40_000 });
    await expect(page.getByRole('button', { name: 'Other side' })).toBeVisible();
    await page.locator('.swatches [data-wear=volt]').click();
    await expect(page.locator('html')).toHaveAttribute('data-look', 'volt', { timeout: 15_000 });
    await expect(live(page)).toBeVisible();
    await page.getByRole('radio', { name: 'Deep' }).check();
    await expect(page.locator('[data-muscle]')).toContainText('Tap a muscle');
    expect(await breaks(page, '#body')).toEqual([]);
  });

  test('stays a picture, and says so, when it can’t be drawn', async ({ page }) => {
    await page.route('**/body.bin*', (r) => r.abort());
    await page.goto('/');
    await page.locator('[data-wake]').click();
    await expect(page.locator('[data-wake-label]')).toHaveText('It didn’t load. Try again');
    await expect(page.locator('.stage-still .in-gold')).toBeVisible();
    await page.getByRole('radio', { name: 'Quads' }).check();
    await expect(page.locator('[data-muscle]')).toContainText('Quads');
  });
});

test.describe('finding things', () => {
  test('searches the questions', async ({ page }) => {
    await page.goto('/faq/');
    const all = await page.locator('[data-item]:visible').count();
    await page.getByRole('searchbox').fill('GST');
    const few = await page.locator('[data-item]:visible').count();
    expect(few).toBeGreaterThan(0);
    expect(few).toBeLessThan(all);
    await expect(page.locator('[data-found]')).toHaveText(`${few} results`);
    await page.getByRole('searchbox').fill('zebra');
    await expect(page.locator('[data-nothing]')).toBeVisible();
    await expect(page.locator('[data-item]:visible')).toHaveCount(0);
  });

  test('what we suggest typing finds something', async ({ page }) => {
    for (const path of ['/faq/', '/features/']) {
      await page.goto(path);
      const box = page.getByRole('searchbox'), tips = [...((await box.getAttribute('placeholder')) ?? '').matchAll(/“([^”]+)”/g)].map((m) => m[1]);
      expect(tips).toHaveLength(2);
      for (const tip of tips) {
        await box.fill(tip);
        expect(await page.locator('[data-item]:visible').count(), `${path} ${tip}`).toBeGreaterThan(0);
      }
    }
  });

  test('says which topic you are reading', async ({ page }, info) => {
    desktopOnly(info.project.name);
    await calm(page);
    await page.goto('/faq/');
    for (const id of ['data', 'owners']) {
      await page.locator(`.jump a[href="#${id}"]`).click();
      await expect(page.locator(`.jump a[href="#${id}"]`)).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('.jump [aria-current]')).toHaveCount(1);
    }
  });

  test('searches features, and one person’s features', async ({ page }) => {
    await page.goto('/features/');
    const all = await page.locator('[data-item]').count(), seen = page.locator('[data-item]:visible');
    await page.getByRole('radio', { name: 'Members' }).check();
    const theirs = await seen.count();
    expect(theirs).toBeGreaterThan(5);
    expect(theirs).toBeLessThan(all);
    await page.getByRole('searchbox').fill('idli');
    await page.getByRole('radio', { name: 'Everyone' }).check();
    await expect(seen).toHaveCount(1);
  });

  test('on a phone the features fold, and a search opens what it finds', async ({ page }, info) => {
    phoneOnly(info.project.name);
    await calm(page);
    await page.goto('/features/');
    const food = page.locator('#food'), heading = food.getByRole('button', { name: 'Food' });
    await expect(page.locator('#running [data-item]').first()).toBeVisible();
    await expect(heading).toHaveAttribute('aria-expanded', 'false');
    await expect(food.locator('[data-item]:visible')).toHaveCount(0);
    await heading.click();
    await expect(heading).toHaveAttribute('aria-expanded', 'true');
    await expect(food.locator('[data-item]').first()).toBeVisible();
    expect(await breaks(page, '.features')).toEqual([]);
    await page.getByRole('searchbox').fill('streak');
    await expect(page.locator('#progress [data-item]:visible')).toHaveCount(1);
    await page.getByRole('searchbox').fill('');
    await expect(page.locator('#progress [data-item]:visible')).toHaveCount(0);
    await page.goto('/features/#library');
    await expect(page.locator('#library [data-item]').first()).toBeVisible();
    await expect(page.locator('#library')).toBeInViewport();
  });

  test('a link to one answer opens it', async ({ page }) => {
    await page.goto('/support/#invite');
    await expect(page.locator('#invite')).toHaveAttribute('open', '');
    await expect(page.locator('#invite')).toBeInViewport();
  });
});

test('the practice site hands out the website, and nothing else from this folder', async ({ request }, info) => {
  desktopOnly(info.project.name);
  // `npm run phone` opens it to the whole Wi-Fi. Windows knows a file by more than one name.
  for (const path of ['/.git/config', '/GIT~1/config', '/package.json', '/PACKAGE.JSON', '/src/facts.ts', '/src./facts.ts', '/tests/help.ts', '/node_modules/sharp/package.json', '/_config.yml', '/..%2fpackage.json/']) {
    expect((await request.get(path)).ok(), path).toBe(false);
  }
  expect((await request.get('/emails/invite.html')).ok()).toBe(true);
});
