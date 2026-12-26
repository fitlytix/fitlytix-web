import { icon, type IconName } from '../icons.ts';
import { EMAIL, WHATSAPP_HELP } from '../facts.ts';
import { button, each, scene } from '../parts.ts';
import type { Page } from '../layout.ts';

const mail = `mailto:${EMAIL}?subject=Fitlytix%20support%20request`;
const TROUBLE: [string, IconName, string, string, string?][] = [
  ['invite', 'mail', 'My invite never came', '<p>Look in spam and promotions first. The email comes from Fitlytix, not from your gym’s own address.</p><p>Still nothing? Ask your gym to check your email address and invite you again. Only your gym can let people in, so we can’t send it for them.</p>'],
  ['link', 'link', 'My link doesn’t work', '<p>Each link works once, and only for a while. That keeps your account safe. Get a new one with the email your invite came to.</p>', button('/forgot-password/', 'Send me a new link')],
  ['password', 'lock', 'I forgot my password', '<p>We email you a link to choose a new one. It works for one hour.</p>', button('/forgot-password/', 'Choose a new password')],
  ['app', 'warning', 'Something in the app is broken', '<p>Check that you’re online. Then close the app completely and open it again.</p><p>Still broken? Send us a screenshot, and tell us the last thing you pressed.</p>', button(WHATSAPP_HELP, 'Tell us on WhatsApp', { icon: 'whatsapp' })],
  ['trainer', 'people', 'A trainer left our gym', '<p>End their access in the app, and it stops at once. Their members then show up on your first screen, ready for a new trainer, with their whole history.</p>', button('/for-gyms/#leaving', 'See the three steps', { kind: 'soft' })],
  ['data', 'doc', 'I want to see my data', '<p>Write to us from the email you sign in with. We reply with a summary of the personal data we have on you.</p><p>Deleting your account too? Get your copy first. Afterwards there is nothing left to send.</p>', button(`mailto:${EMAIL}?subject=A%20copy%20of%20my%20data`, 'Ask for my data', { kind: 'soft' })],
  ['delete', 'trash', 'I want to delete my account', '<p>There is a button in your profile in the app. Or start here, without signing in. Either way an email comes first, and we delete only when you say yes in it.</p>', button('/delete-account/', 'Delete my account', { kind: 'soft' })],
];

export const support: Page = {
  path: '/support/',
  weight: 0.6,
  title: 'Support: get help with Fitlytix',
  description: 'No invite, a link that doesn’t work, a forgotten password or something broken in the app: quick fixes for each, and a person to write to when they don’t help.',
  scripts: ['find'],
  body: `<section class="open"><div class="wrap help"><div class="open-words"><h1>How can we help?</h1><p class="lead">Pick what went wrong. Most of these take a minute to fix.</p></div>
<div class="triage">${each(TROUBLE, ([id, name, title, text, go]) => `<details class="q panel" id="${id}"><summary>${icon(name)}<span>${title}</span>${icon('plus', 22)}</summary><div class="a">${text}${go ? `<div class="row">${go}</div>` : ''}</div></details>`)}</div>
<section class="write" id="write"><h2>Rather talk to a person?</h2><p class="soft">A real person answers, within two working days. Tell us which gym you’re at and the email you sign in with, and we can start right away.</p>
<div class="row">${button(WHATSAPP_HELP, 'WhatsApp us', { icon: 'whatsapp' })}${button(mail, EMAIL, { kind: 'soft', icon: 'mail' })}</div>${scene('help')}</section></div></section>`,
};
