import type { User } from '@supabase/supabase-js';
import { $$, need } from './dom.ts';
import { acceptInvite, client, explain, gymName, leave, OFFLINE, offline, openSession, readLink, redeem, rules, type Link, type Opened } from './auth.ts';
import { busy, check, complain, forgive, quiet } from './form.ts';

type Mode = 'recovery' | 'client' | 'trainer';
const WORDS: Record<Mode, { title: string; text: string; done: string; after: string }> = {
  recovery: { title: 'Choose a new password.', text: 'From now on you sign in to the app with this one.', done: 'Password changed.', after: 'You can use it straight away.' },
  client: { title: 'Choose a password.', text: 'With it you open the app and see your workouts, food and progress.', done: 'You’re in.', after: 'Your trainer’s plan is waiting in the app.' },
  trainer: { title: 'Choose a password.', text: 'With it you open the app and see your day and your members.', done: 'You’re in.', after: 'Your day is waiting in the app.' },
};
const say = (what: string, words: string): void => { need(`[data-${what}]`).textContent = words; };
const show = (state: string): void => { for (const el of $$('[data-state]')) el.hidden = el.dataset.state !== state; };

let mode: Mode = 'trainer', user: User | null = null;

async function openForm(link: Pick<Link, 'type'> & Partial<Link>, opened: Opened): Promise<void> {
  if (!opened.ok) {
    if (opened.reason === 'missing') {
      // Opened without a link. Nothing here says who this is, so the words fit everyone.
      say('error-title', 'Your link is in your email.');
      say('error-text', 'You set your password here, but only with the link from your invite or reset email. If that link doesn’t work any more, get a new one.');
    } else {
      if (opened.reason === 'failed') say('error-title', 'That didn’t work.');
      say('error-text', opened.message);
    }
    show('error');
    return;
  }
  user = opened.user;
  mode = link.type === 'recovery' ? 'recovery' : link.isClient || user.user_metadata?.role === 'client' ? 'client' : 'trainer';
  say('title', WORDS[mode].title);
  say('text', WORDS[mode].text);
  need<HTMLInputElement>('#account-email').value = user.email ?? '';
  const gym = await gymName(user);
  if (gym) {
    say('gym-name', gym);
    need('[data-gym] .face').textContent = gym.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    need('[data-gym]').hidden = false;
  }
  show('form');
  need('#password').focus();
}

const link = readLink();
if (link.tokenHash) {
  // Our own emails. The link is only used up when a person presses the button.
  if (link.linkType === 'recovery') {
    say('ready-title', 'Welcome back.');
    say('ready-text', 'One press, and you choose a new password.');
  }
  const go = need<HTMLButtonElement>('#continue');
  go.addEventListener('click', async () => {
    quiet('ready-problem');
    busy(go, true);
    const opened = await redeem(link);
    busy(go, false);
    if (!opened.ok && opened.reason === 'retry') complain(opened.message, 'ready-problem');
    else await openForm({ type: link.linkType }, opened);
  });
  show('ready');
} else {
  void openSession(link).then((opened) => openForm(link.resuming ? { type: link.linkType } : link, opened));
}

const form = need<HTMLFormElement>('#password-form'), password = need<HTMLInputElement>('#password'), send = need<HTMLButtonElement>('#send'), eye = need<HTMLButtonElement>('[data-show]');
forgive(form);
eye.addEventListener('click', () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  eye.setAttribute('aria-pressed', String(visible));
});
password.addEventListener('input', () => {
  const now = rules(password.value);
  for (const li of $$('[data-rule]')) li.classList.toggle('ok', now[li.dataset.rule as keyof typeof now]);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  quiet();
  if (!check(form, [['password', !Object.values(rules(password.value)).every(Boolean) && 'Use at least 8 characters, with a letter and a number.']])) return;

  busy(send, true, 'Saving');
  const { error } = await client.auth.updateUser({ password: password.value });
  if (error) {
    busy(send, false, 'Save password');
    complain(offline(error) ? OFFLINE : explain(error.message));
    return;
  }
  // Only a trainer's invite has a row to close.
  if (mode === 'trainer' && user) await acceptInvite(user);
  await leave();

  say('done-title', WORDS[mode].done);
  say('done-text', WORDS[mode].after);
  if (user?.email) say('done-email', user.email);
  show('success');
  need('[data-state=success]').focus();
});
