import { icon } from '../icons.ts';
import { EMAIL, WHATSAPP_SALES } from '../facts.ts';
import { button, each, field, noScript, problem, submit, ticks } from '../parts.ts';
import { floor, type Page } from '../layout.ts';

// What gets saved, and what people read. The first are stored, so they stay as they are.
const TRAINERS: [string, string][] = [['Just me', 'Just me'], ['2 to 5', '2 to 5'], ['6 to 10', '6 to 10'], ['More than 10', 'More than 10'], ['More than one location', 'More than one location']];

export const demo: Page = {
  path: '/demo/',
  weight: 0.8,
  title: 'Book a demo | Fitlytix',
  description: 'See the whole app on a call, in a demo gym that’s already full of trainers, members and sessions. We reply within two working days.',
  scripts: ['demo'],
  body: `${floor(`<div class="two demo-top form-first"><div><h1>See it on a call.</h1><p class="lead">We open a demo gym that’s already busy and show you your side, your trainers’ side and what your members get.</p>
<div class="demo-steps">${ticks(['You see the app, not slides', 'You get a straight answer on price for a gym your size', 'We talk through setting up yours, which takes about two days', 'If it isn’t right for you, we’ll say so'])}</div>
<p class="after soft">Rather type? <a href="${WHATSAPP_SALES.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p></div>
<div class="card" id="book"><div data-form><h2 class="sr">Your details</h2>${noScript(`This form needs JavaScript. Without it, email us at ${EMAIL} and we’ll set up a time.`)}
<form class="form" id="demo" novalidate>
${field('gym', 'Gym name', { auto: 'organization' })}
<div class="pair">${field('name', 'Your name', { auto: 'name' })}${field('city', 'City', { auto: 'address-level2', optional: true })}</div>
${field('phone', 'Phone or WhatsApp', { type: 'tel', auto: 'tel', mode: 'tel', place: '98765 43210' })}
${field('email', 'Email', { type: 'email', auto: 'email', mode: 'email' })}
<div><fieldset class="choices" id="trainers" role="radiogroup" aria-required="true" aria-describedby="trainers-error" tabindex="-1"><legend>How many trainers?</legend>${each(TRAINERS, ([value, label]) => `<label><input type="radio" name="trainers" value="${value}"><span>${label}</span></label>`)}</fieldset><p class="wrong" id="trainers-error" hidden></p></div>
<div class="field"><label for="message">What should we show you? <span class="opt">if you like</span></label><textarea id="message" name="message" placeholder="What you use today, and what annoys you about it"></textarea></div>
<div><label class="tick"><input type="checkbox" id="consent" required aria-describedby="consent-error"><span>You can contact me about this, as the <a href="/privacy/">privacy policy</a> says.</span></label><p class="wrong" id="consent-error" hidden></p></div>
${problem()}${submit('Book a demo')}<p class="small">We reply within two working days.</p></form></div>
<div class="sent" data-sent hidden tabindex="-1"><span class="big-tick">${icon('check', 32)}</span><h2>We’ve got it.</h2><p class="lead">We’ll be in touch within two working days to agree a time.</p><div class="row after">${button('/features/', 'Look around meanwhile', { kind: 'soft' })}</div></div></div></div>`)}`,
};
