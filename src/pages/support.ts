import { icon } from '../icons.ts';
import { EMAIL, WHATSAPP_HELP } from '../facts.ts';
import { button, each } from '../parts.ts';
import { floor, type Page } from '../layout.ts';

const mail = `mailto:${EMAIL}?subject=Fitlytix%20support%20request`;
const TROUBLE: [string, string, string, string?][] = [
  ['invite', 'I never got my invite', '<p>Look in spam and promotions first. It comes from Fitlytix, not from your gym’s own address.</p><p>Not there? Ask your trainer or gym to check the email they typed, then send it again. We can’t send it for them, because only your gym can let people in.</p>'],
  ['link', 'My link has expired or doesn’t work', '<p>Links work once and stop after a while, for safety. Get a new one with the email your gym invited.</p>', button('/forgot-password/', 'Send me a new link')],
  ['password', 'I forgot my password', '<p>We’ll email you a link to choose a new one. It works for one hour.</p>', button('/forgot-password/', 'Reset my password')],
  ['app', 'Something in the app isn’t working', '<p>Close the app fully and open it again, and check you’re online. If it still happens, tell us what you were doing, what you expected and what happened instead. A screenshot helps.</p>', button(WHATSAPP_HELP, 'Tell us on WhatsApp', { icon: 'whatsapp' })],
  ['trainer', 'A trainer left our gym', '<p>Owners can end a trainer’s access in the app, and it stops straight away. Their members show up under Needs you, ready to hand to someone else with their whole history.</p>', button('/for-gyms/#leaving', 'See how it works', { kind: 'soft' })],
  ['data', 'I want a copy of my data', `<p>Email us from the address on your account and we’ll send a summary of what we hold about you. Ask before you delete your account, because we can’t get it back afterwards.</p>`, button(`mailto:${EMAIL}?subject=A%20copy%20of%20my%20data`, 'Ask for my data', { kind: 'soft' })],
  ['delete', 'I want to delete my account', '<p>You can do it from your profile in the app, or here without signing in. Nothing is deleted until you confirm from an email.</p>', button('/delete-account/', 'Delete my account', { kind: 'soft' })],
];

export const support: Page = {
  path: '/support/',
  weight: 0.6,
  title: 'Support: get help with Fitlytix',
  description: 'Invite not arrived, link expired, forgotten password or something not working. Quick fixes, and how to reach a person at Fitlytix.',
  scripts: ['find'],
  body: `${floor('<h1>What’s gone wrong?</h1><p class="lead">Pick the closest one. Most take a minute.</p>')}
<section class="part tight"><div class="wrap narrow triage"><div class="qs">${each(TROUBLE, ([id, title, text, go]) => `<details class="q" id="${id}"><summary><span>${title}</span>${icon('plus', 24)}</summary><div class="a">${text}${go ? `<div class="row">${go}</div>` : ''}</div></details>`)}</div></div></section>
<section class="floor band" id="write"><div class="wrap two halves"><div><h2>None of these? Write to us.</h2><p class="lead after">A person reads it and replies within two working days. Tell us your gym’s name and the email on your account, so we can find you.</p></div>
<div class="row">${button(WHATSAPP_HELP, 'WhatsApp us', { icon: 'whatsapp' })}${button(mail, EMAIL, { kind: 'soft', icon: 'mail' })}</div></div></section>`,
};
