// Everything people do that reaches Supabase. old-site.json is what the site before this redesign asked for in the same situations
// (commit dfa3559, run against the same stand-in), so these fail if a page ever starts asking for something else.
import type { AddressInfo } from 'node:net';
import { expect, test, type Locator, type Page } from '@playwright/test';
import OLD from './old-site.json' with { type: 'json' };
import { serve } from '../tools/serve.ts';
import { session, standIn, TOKEN_HASH, type Role } from './supabase.ts';

const PASSWORD = 'better2026';
const INVITE = `/welcome/?token_hash=${TOKEN_HASH}&link=invite`, RESET = `/welcome/?token_hash=${TOKEN_HASH}&link=recovery`;
/** The part after # that Supabase adds when a link went through it first. */
const spent = (role: Role, type: string): string => {
  const { access_token, refresh_token } = session(role);
  return `#access_token=${access_token}&expires_in=3600&refresh_token=${refresh_token}&token_type=bearer&type=${type}`;
};
const go = (page: Page): Promise<void> => page.getByRole('button', { name: 'Continue' }).click();
const choose = async (page: Page, password = PASSWORD): Promise<void> => {
  await page.getByLabel('New password').fill(password);
  await page.getByRole('button', { name: 'Save password' }).click();
};
const heading = (page: Page): Locator => page.getByRole('heading', { level: 1 });

test.describe('asks Supabase for the same things as before', () => {
  const flows: [keyof typeof OLD, Role, string, (page: Page) => Promise<void>][] = [
    ['trainer opens an invite', 'trainer', INVITE, async (page) => { await go(page); await choose(page); await expect(heading(page)).toHaveText('You’re ready.'); }],
    ['member opens an invite', 'client', INVITE, async (page) => { await go(page); await choose(page); await expect(heading(page)).toHaveText('You’re ready.'); }],
    ['somebody opens a reset', 'trainer', RESET, async (page) => { await go(page); await choose(page); await expect(heading(page)).toHaveText('Password changed.'); }],
    ['trainer opens an older invite', 'trainer', `/${spent('trainer', 'invite')}`, async (page) => { await choose(page); await expect(heading(page)).toHaveText('You’re ready.'); }],
    ['member opens an older invite', 'client', `/?type=client${spent('client', 'invite')}`, async (page) => { await choose(page); await expect(heading(page)).toHaveText('You’re ready.'); }],
    ['somebody opens an older reset', 'trainer', `/welcome/${spent('trainer', 'recovery')}`, async (page) => { await choose(page); await expect(heading(page)).toHaveText('Password changed.'); }],
    ['trainer refreshes halfway', 'trainer', INVITE, async (page) => { await go(page); await expect(page.getByLabel('New password')).toBeVisible(); await page.reload(); await choose(page); await expect(heading(page)).toHaveText('You’re ready.'); }],
    ['somebody asks for a new link', 'trainer', '/forgot-password/', async (page) => { await page.getByLabel('Email').fill(' member@example.com '); await page.getByRole('button', { name: 'Send the link' }).click(); await expect(heading(page)).toHaveText('Check your email.'); }],
    ['an owner books a demo', 'trainer', '/demo/', async (page) => {
      await fillDemo(page, { gym: 'Apex Strength Club', name: 'Kavitha R', phone: '98765 43210', city: 'Chennai', message: 'We use a register today.' });
      await page.getByRole('radio', { name: '6 to 10' }).check();
      await sendDemo(page);
      await expect(page.locator('[data-sent]')).toBeVisible();
    }],
    ['an owner leaves out what they can', 'trainer', '/demo/?trainers=multi', async (page) => { await fillDemo(page, { gym: 'Apex', name: 'K', phone: '+91 98765-43210' }); await sendDemo(page); await expect(page.locator('[data-sent]')).toBeVisible(); }],
    ['somebody asks for deletion', 'trainer', '/delete-account/', async (page) => { await page.getByLabel('Email on your account').fill('member@example.com'); await page.getByRole('button', { name: 'Send me the links' }).click(); await expect(page.locator('[data-sent]')).toBeVisible(); }],
    ['somebody confirms deletion', 'trainer', '/confirm-deletion/?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=c%3A42', async (page) => { await page.getByRole('button', { name: 'Yes, go ahead' }).click(); await page.waitForURL(/functions\/v1\/confirm-deletion/); }],
  ];
  for (const [name, role, path, act] of flows) {
    test(name, async ({ page, baseURL }) => {
      const seen = await standIn(page, { role });
      await page.goto(path);
      await act(page);
      await expect.poll(() => seen.calls.length).toBe(OLD[name].calls.length);
      expect(seen.calls).toEqual(OLD[name].calls);
      expect(page.url().replace(baseURL as string, '')).toBe(OLD[name].endsAt);
      expect(seen.outside).toEqual([]);
    });
  }
});

test.describe('setting a password', () => {
  test('nothing is used up until somebody presses Continue', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto(INVITE);
    await expect(heading(page)).toHaveText('You’re invited.');
    await page.waitForTimeout(400);
    expect(seen.calls).toEqual([]);
  });

  test('says which gym and account it is for, and hides the link from the address', async ({ page }) => {
    await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await expect(page.getByText('Apex Strength Club')).toBeVisible();
    await expect(page.getByLabel('Your email')).toHaveValue('trainer@example.com');
    expect(page.url()).not.toContain(TOKEN_HASH);
  });

  test('works when the gym’s name can’t be read, or the invite can’t be closed', async ({ page }) => {
    await standIn(page, { answers: { gyms: { status: 406, body: { message: 'no' } }, trainer_invites: 'offline' } });
    await page.goto(INVITE);
    await go(page);
    await choose(page);
    await expect(heading(page)).toHaveText('You’re ready.');
  });

  test('checks the password as it is typed, and before it is sent', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto(RESET);
    await go(page);
    await page.getByLabel('New password').fill('short');
    await expect(page.locator('[data-rule].ok')).toHaveText(['a letter']);
    await page.getByRole('button', { name: 'Save password' }).click();
    await expect(page.locator('#password-error')).toHaveText('Use at least 8 characters, with a letter and a number.');
    await expect(page.getByLabel('New password')).toBeFocused();
    expect(seen.calls.some((c) => c.method === 'PUT')).toBe(false);
    await page.getByLabel('New password').fill(PASSWORD);
    await expect(page.locator('[data-rule].ok')).toHaveCount(3);
    await expect(page.locator('#password-error')).toBeHidden();
  });

  test('shows and hides the password', async ({ page }) => {
    await standIn(page);
    await page.goto(INVITE);
    await go(page);
    const box = page.getByLabel('New password'), eye = page.getByRole('button', { name: 'Show the password' });
    await box.fill(PASSWORD);
    await expect(box).toHaveAttribute('type', 'password');
    await eye.click();
    await expect(box).toHaveAttribute('type', 'text');
    await expect(eye).toHaveAttribute('aria-pressed', 'true');
  });

  test('says so when Supabase turns the password down, and lets them try again', async ({ page }) => {
    const seen = await standIn(page, { answers: { user: { status: 422, body: { code: 'same_password', message: 'New password should be different from the old password.' } } } });
    await page.goto(RESET);
    await go(page);
    await choose(page);
    await expect(page.getByRole('alert')).toHaveText('That’s your old password. Choose a different one.');
    delete seen.answers.user;
    await choose(page, 'another2026');
    await expect(heading(page)).toHaveText('Password changed.');
  });

  test('says so when the connection drops while saving, and keeps what was typed', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await expect(page.getByLabel('New password')).toBeVisible();
    seen.answers.user = 'offline';
    await choose(page);
    await expect(page.getByRole('alert')).toHaveText('We couldn’t connect. Check your internet and try again.');
    await expect(page.getByLabel('New password')).toHaveValue(PASSWORD);
    delete seen.answers.user;
    await page.getByRole('button', { name: 'Save password' }).click();
    await expect(heading(page)).toHaveText('You’re ready.');
  });

  test('says what to do when they have been signed out in the meantime', async ({ page }) => {
    await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await expect(page.getByLabel('New password')).toBeVisible();
    await page.evaluate(() => { localStorage.clear(); }); // finished in another tab
    await choose(page);
    await expect(page.getByRole('alert')).toHaveText(/^This page has timed out\./);
  });

  test('forgets them afterwards, so the next person at this computer isn’t signed in', async ({ page }) => {
    await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await choose(page);
    await expect(heading(page)).toHaveText('You’re ready.');
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('auth-token')))).toEqual([]);
  });

  test('doesn’t open for whoever comes next on a shared computer', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await expect(page.getByLabel('New password')).toBeVisible(); // and they walk away without finishing
    await page.goto('/welcome/');
    await expect(heading(page)).toHaveText('Open the link in your email.');
    expect(seen.calls.some((c) => c.method === 'PUT')).toBe(false);
  });
});

test.describe('links that don’t work', () => {
  for (const [name, answer] of [['used or too old', { status: 403, body: { code: 'otp_expired', message: 'Email link is invalid or has expired' } }]] as const) {
    test(name, async ({ page }) => {
      await standIn(page, { answers: { verify: answer } });
      await page.goto(INVITE);
      await go(page);
      await expect(heading(page)).toHaveText('This link has expired.');
      await expect(page.getByRole('link', { name: 'Send me a new link' })).toHaveAttribute('href', '/forgot-password/');
    });
  }
  for (const [name, answer, says] of [
    ['no connection', 'offline', 'We couldn’t connect. Check your internet and try again.'],
    ['Supabase is down', { status: 503, body: {} }, 'We’re having trouble right now. Wait a minute and try again.'],
    ['too many tries', { status: 429, body: { message: 'rate limit' } }, 'We’re having trouble right now. Wait a minute and try again.'],
  ] as const) {
    test(`${name}: the link is still good, so it can be tried again`, async ({ page }) => {
      const seen = await standIn(page, { answers: { verify: answer } });
      await page.goto(INVITE);
      await go(page);
      await expect(page.getByRole('alert')).toHaveText(says);
      delete seen.answers.verify;
      await go(page);
      await expect(page.getByLabel('New password')).toBeVisible();
    });
  }

  test('an older link opened without a connection isn’t called expired, and a refresh is enough', async ({ page }) => {
    const seen = await standIn(page, { role: 'client', answers: { user: 'offline' } });
    await page.goto(`/?type=client${spent('client', 'invite')}`);
    await expect(heading(page)).toHaveText('That didn’t work.');
    await expect(page.locator('[data-error-text]')).toHaveText('We couldn’t connect. Check your internet, then refresh this page.');
    delete seen.answers.user;
    await page.reload();
    await expect(page.getByLabel('New password')).toBeVisible();
  });

  test('already spent before it got here, and words in the address are never shown', async ({ page }) => {
    await standIn(page);
    await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Call+this+number+now');
    await expect(page).toHaveURL(/\/welcome\//);
    await expect(heading(page)).toHaveText('This link has expired.');
    await page.goto('about:blank');
    await page.goto('/welcome/?error=server_error&error_description=Call+this+number+now');
    await expect(heading(page)).toHaveText('That didn’t work.');
    await expect(page.locator('body')).not.toContainText('Call this number');
  });

  test('no link at all', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/welcome/');
    await expect(heading(page)).toHaveText('Open the link in your email.');
    expect(seen.calls).toEqual([]);
  });
});

test.describe('asking for a new link', () => {
  const ask = async (page: Page, email = 'nobody@example.com'): Promise<void> => { await page.getByLabel('Email').fill(email); await page.getByRole('button', { name: 'Send the link' }).click(); };

  test('looks the same whether or not the account exists', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/forgot-password/');
    await ask(page);
    await expect(heading(page)).toHaveText('Check your email.');
    const fine = await page.locator('[data-sent]').innerText();
    seen.answers.recover = { status: 400, body: { message: 'User not found' } };
    await page.getByRole('button', { name: 'try another email' }).click();
    await ask(page);
    await expect(heading(page)).toHaveText('Check your email.');
    expect(await page.locator('[data-sent]').innerText()).toBe(fine);
  });

  for (const [name, answer, says] of [
    ['too many tries', { status: 429, body: { code: 'over_email_send_rate_limit', message: 'email rate limit exceeded' } }, 'Too many tries. Wait a minute and try again.'],
    ['no connection', 'offline', 'We couldn’t connect. Check your internet and try again.'],
  ] as const) {
    test(name, async ({ page }) => {
      await standIn(page, { answers: { recover: answer } });
      await page.goto('/forgot-password/');
      await ask(page);
      await expect(page.getByRole('alert')).toHaveText(says);
    });
  }

  test('an address that isn’t one', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/forgot-password/');
    await ask(page, 'not an email');
    await expect(page.locator('#email-error')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeFocused();
    expect(seen.calls).toEqual([]);
  });
});

async function fillDemo(page: Page, { gym = 'Apex', name = 'Kavitha', email = 'owner@example.com', phone = '98765 43210', city = '', message = '' } = {}): Promise<void> {
  await page.getByLabel('Gym name').fill(gym);
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Phone or WhatsApp').fill(phone);
  if (city) await page.getByLabel('City').fill(city);
  if (message) await page.getByLabel('What should we show you?').fill(message);
}
const sendDemo = async (page: Page): Promise<void> => { await page.getByRole('checkbox', { name: /contact me/ }).check(); await page.locator('#demo').getByRole('button', { name: 'Book a demo' }).click(); };

test.describe('booking a demo', () => {
  test('points at what’s missing, first thing first', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/demo/');
    await page.locator('#demo').getByRole('button', { name: 'Book a demo' }).click();
    await expect(page.locator('#demo .wrong:visible')).toHaveCount(6);
    await expect(page.getByLabel('Gym name')).toBeFocused();
    await expect(page.getByLabel('Gym name')).toHaveAttribute('aria-invalid', 'true');
    expect(seen.calls).toEqual([]);
    await page.getByLabel('Gym name').fill('Apex');
    await expect(page.locator('#gym-error')).toBeHidden();
  });

  test('takes Indian numbers and international ones, and nothing else', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/demo/?trainers=gym');
    await fillDemo(page, { phone: '12345' });
    await sendDemo(page);
    await expect(page.locator('#phone-error')).toBeVisible();
    expect(seen.calls).toEqual([]);
    await page.getByLabel('Phone or WhatsApp').fill('+44 20 7946 0958');
    await page.locator('#demo').getByRole('button', { name: 'Book a demo' }).click();
    await expect(page.locator('[data-sent]')).toBeVisible();
  });

  for (const [name, answer, says] of [['no connection', 'offline', /couldn’t reach our server/], ['the database says no', { status: 401, body: { message: 'no' } }, /couldn’t send that/]] as const) {
    test(`${name}: says so, keeps what was typed, and never pretends`, async ({ page }) => {
      const seen = await standIn(page, { answers: { demo_requests: answer } });
      // Browsers are sometimes wrong about this. When the database has answered, the connection isn’t the problem.
      await page.addInitScript(() => { Object.defineProperty(navigator, 'onLine', { value: false }); });
      await page.goto('/demo/?trainers=gym');
      await fillDemo(page);
      await sendDemo(page);
      await expect(page.getByRole('alert')).toHaveText(says);
      await expect(page.locator('[data-sent]')).toBeHidden();
      await expect(page.getByLabel('Gym name')).toHaveValue('Apex');
      delete seen.answers.demo_requests;
      await page.locator('#demo').getByRole('button', { name: 'Book a demo' }).click();
      await expect(page.locator('[data-sent]')).toBeVisible();
    });
  }

  test('goes in as a visitor, even right after somebody opened an email link here', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto(INVITE);
    await go(page);
    await expect(page.getByLabel('New password')).toBeVisible();
    await page.goto('/demo/?trainers=gym');
    await fillDemo(page);
    await sendDemo(page);
    await expect(page.locator('[data-sent]')).toBeVisible();
    expect(seen.calls.at(-1)).toMatchObject({ path: '/rest/v1/demo_requests', as: 'visitor' });
  });

  for (const [preset, label] of [['solo', 'Just me'], ['small', '2 to 5'], ['gym', '6 to 10'], ['large', 'More than 10'], ['multi', 'More than one location']]) {
    test(`arrives knowing the answer: ${preset}`, async ({ page }) => {
      await page.goto(`/demo/?trainers=${preset}`);
      await expect(page.getByRole('radio', { name: label, exact: true })).toBeChecked();
    });
  }
  test('assumes nothing otherwise', async ({ page }) => {
    await page.goto('/demo/?trainers=nonsense');
    await expect(page.locator('[name=trainers]:checked')).toHaveCount(0);
  });
});

test.describe('deleting an account', () => {
  for (const [name, answer] of [['no connection', 'offline'], ['the database says no', { status: 500, body: {} }]] as const) {
    test(`${name}: says so and never pretends`, async ({ page }) => {
      await standIn(page, { answers: { deletion_requests: answer } });
      await page.goto('/delete-account/');
      await page.getByLabel('Email on your account').fill('member@example.com');
      await page.getByRole('button', { name: 'Send me the links' }).click();
      await expect(page.getByRole('alert')).toContainText('support@fitlytix.in');
      await expect(page.locator('[data-sent]')).toBeHidden();
    });
  }

  test('asked too often: says what to do instead of blaming a fault', async ({ page }) => {
    // What the table's own trigger answers after five requests in an hour (16.7-launch_blockers.sql in the app).
    await standIn(page, { answers: { deletion_requests: { status: 400, body: { code: '22023', details: null, hint: null, message: 'Too many requests for this address. Try again in an hour.' } } } });
    await page.goto('/delete-account/');
    await page.getByLabel('Email on your account').fill('member@example.com');
    await page.getByRole('button', { name: 'Send me the links' }).click();
    await expect(page.getByRole('alert')).toContainText('too many requests for this address');
    await expect(page.locator('[data-sent]')).toBeHidden();
  });

  test('opening the link does nothing by itself', async ({ page }) => {
    const seen = await standIn(page);
    await page.goto('/confirm-deletion/?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=c%3A42');
    await expect(page.getByRole('button', { name: 'Yes, go ahead' })).toBeEnabled();
    await page.waitForTimeout(400);
    expect(seen.calls).toEqual([]);
  });

  test('a link we don’t know', async ({ page }) => {
    await page.goto('/confirm-deletion/?token=nonsense');
    await expect(page).toHaveURL('/account-deleted/?status=invalid');
    await expect(heading(page)).toHaveText('We don’t know this link.');
  });

  for (const [status, title] of [['done', 'It’s done.'], ['already', 'Already done.'], ['expired', 'This link has expired.'], ['invalid', 'We don’t know this link.'], ['error', 'We couldn’t finish.'], ['<b>made up</b>', 'We don’t know this link.']]) {
    test(`says what happened: ${status}`, async ({ page }) => {
      await page.goto(`/account-deleted/?status=${encodeURIComponent(status)}`);
      await expect(page.locator('h1:visible')).toHaveText(title);
    });
  }
});

test.describe('the practice copy (npm run serve)', () => {
  test('can be tried from start to finish, and nothing leaves this computer', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'it’s only for this computer');
    const server = await serve('.', 0, true), at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const outside: string[] = [];
    await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, async (route) => { outside.push(route.request().url()); await route.abort(); });

    await page.goto(`${at}/welcome/?token_hash=member&link=invite`);
    await go(page);
    await expect(page.getByLabel('Your email')).toHaveValue('member@example.com');
    await choose(page);
    await expect(heading(page)).toHaveText('You’re ready.');

    await page.goto(`${at}/welcome/?token_hash=used&link=invite`);
    await go(page);
    await expect(heading(page)).toHaveText('This link has expired.');

    await page.goto(`${at}/demo/?trainers=gym`);
    await fillDemo(page);
    await sendDemo(page);
    await expect(page.locator('[data-sent]')).toBeVisible();

    await page.goto(`${at}/delete-account/`);
    await page.getByLabel('Email on your account').fill('member@example.com');
    await page.getByRole('button', { name: 'Send me the links' }).click();
    await expect(page.locator('[data-sent]')).toBeVisible();

    await page.goto(`${at}/confirm-deletion/?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=all`);
    await page.getByRole('button', { name: 'Yes, go ahead' }).click();
    await expect(page).toHaveURL(`${at}/account-deleted/?status=done`);

    expect(outside).toEqual([]);
    server.close();
  });
});
