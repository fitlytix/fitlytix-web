import { EMAIL, WHATSAPP_SALES } from '../facts.ts';
import { button, each, field, noScript, problem, scene, submit } from '../parts.ts';
import type { Page } from '../layout.ts';

// What gets saved, and what people read. The first are stored, so they stay as they are.
const TRAINERS: [string, string][] = [['Just me', 'Just me'], ['2 to 5', '2 to 5'], ['6 to 10', '6 to 10'], ['More than 10', 'More than 10'], ['More than one location', 'More than one location']];
const NEXT: [string, string][] = [
  ['We message you', 'In two working days or less. Then we pick a time.'],
  ['You see the app, live', 'A busy demo gym, on a call: as the owner, as a trainer and as a member.'],
  ['You decide', 'If you like it, we set up your gym in about two days. The first 3 months are free.'],
];

export const demo: Page = {
  path: '/demo/',
  weight: 0.8,
  title: 'Book a demo | Fitlytix',
  description: 'See Fitlytix on a call, in a demo gym full of trainers, members and sessions. Ask anything you like. We message you within two working days.',
  scripts: ['demo'],
  body: `<section class="open"><div class="wrap two form-first"><div class="open-words"><h1>See it for yourself.</h1><p class="lead">We open a gym that is already running on Fitlytix and show you around on a call. Ask us anything.</p>
<div class="demo-next"><h2 class="as-h3">What happens next</h2><ol class="numbered">${each(NEXT, ([t, x]) => `<li><div><h3>${t}</h3><p class="soft">${x}</p></div></li>`)}</ol>
<p class="after">Rather type? <a href="${WHATSAPP_SALES.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>${scene('help')}</div></div>
<div class="card" id="book"><div data-form><h2 class="sr">Your details</h2>${noScript(`This form needs JavaScript. You can write to ${EMAIL} instead, and we arrange it by email.`)}
<form class="form" id="demo" novalidate>
${field('gym', 'Gym name', { auto: 'organization' })}
<div class="twin">${field('name', 'Your name', { auto: 'name' })}${field('city', 'City', { auto: 'address-level2', optional: true })}</div>
${field('phone', 'Phone or WhatsApp', { type: 'tel', auto: 'tel', mode: 'tel', place: '98765 43210' })}
${field('email', 'Email', { type: 'email', auto: 'email', mode: 'email' })}
<div><fieldset class="choices" id="trainers" role="radiogroup" aria-required="true" aria-describedby="trainers-error" tabindex="-1"><legend>How many trainers?</legend>${each(TRAINERS, ([value, label]) => `<label><input type="radio" name="trainers" value="${value}"><span>${label}</span></label>`)}</fieldset><p class="wrong" id="trainers-error" hidden></p></div>
<div class="field"><label for="message">What would you like to see? <span class="opt">if you like</span></label><textarea id="message" name="message" placeholder="How you run things today, and what you’d like to fix"></textarea></div>
<div><label class="tick"><input type="checkbox" id="consent" required aria-describedby="consent-error"><span>You can contact me about this, as the <a href="/privacy/">privacy policy</a> says.</span></label><p class="wrong" id="consent-error" hidden></p></div>
${problem()}${submit('Book a demo')}<p class="small">No card, and nothing to install.</p></form></div>
<div class="sent" data-sent hidden tabindex="-1">${scene('ready')}<h2>Thank you. We’ve got it.</h2><p class="lead">You hear from us within two working days. Then we pick a time that suits you.</p><div class="row after">${button('/features/', 'See what the app does', { kind: 'soft' })}</div></div></div></div></section>`,
};
