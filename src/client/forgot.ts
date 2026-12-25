import { ORIGIN } from '../facts.ts';
import { client, explain, OFFLINE, offline } from './auth.ts';
import { need } from './dom.ts';
import { busy, check, complain, done, forgive, isEmail, quiet } from './form.ts';

const form = need<HTMLFormElement>('#reset'), send = need<HTMLButtonElement>('#send'), input = need<HTMLInputElement>('#email', form);
forgive(form);
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  quiet();
  const email = input.value.trim();
  if (!check(form, [['email', !isEmail(email) && 'Enter an email address, like you@example.com.']])) return;

  busy(send, true, 'Sending');
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${ORIGIN}/welcome/` });
  busy(send, false, 'Send the link');
  // Too many tries, and no connection, are worth saying. Any other answer looks the same as success, so nobody can use this page to
  // find out who has an account.
  if (error && /rate limit|too many/i.test(error.message)) { complain(explain(error.message)); return; }
  if (offline(error)) { complain(OFFLINE); return; }
  done(email);
});
need('[data-again]').addEventListener('click', () => {
  need('[data-sent]').hidden = true;
  need('[data-form]').hidden = false;
  input.select();
});
