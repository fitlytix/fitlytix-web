// Asks for a deletion email. Nothing is deleted here: the links in the email are what prove the account is theirs.
import { EMAIL } from '../facts.ts';
import { need } from './dom.ts';
import { add, busy, check, complain, done, forgive, isEmail, quiet } from './form.ts';

const form = need<HTMLFormElement>('#deletion'), send = need<HTMLButtonElement>('#send');
forgive(form);
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  quiet();
  const email = need<HTMLInputElement>('#email', form).value.trim();
  if (!check(form, [['email', !isEmail(email) && 'Enter the email address on your account.']])) return;

  busy(send, true, 'Sending');
  // `scope` is what the app sends too. Which gyms and roles are behind the address is worked out on the server.
  const answer = await add('deletion_requests', { email, scope: 'account' });
  if (answer === 'ok') { done(email); return; }
  busy(send, false, 'Send me the links');
  complain({
    offline: `That didn’t go through. Is your internet on? An ad blocker or a VPN can stop it too. If it keeps happening, write to ${EMAIL}.`,
    'too many': 'There have been too many requests for this address in the last hour. Look for our newest email, in spam too, or try again later.',
    refused: `We couldn’t save that just now. Write to ${EMAIL}, and we do it by hand.`,
  }[answer]);
});
