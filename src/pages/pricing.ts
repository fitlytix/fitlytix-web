import { button, each, more, questions, ticks } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';
import { PLANS } from '../facts.ts';
import { pick } from '../questions.ts';
import { picker } from '../try.ts';

const FACTS: [string, string][] = [
  ['No setup fee', 'We set up your gym and train your team without charging for it.'],
  ['No price per member', 'Add fifty this month. Your bill stays where it was.'],
  ['The members’ app is included', 'Their plans, food and progress are part of every plan.'],
  ['No long contract', 'Pay monthly, or yearly if you prefer. Stop at the end of any billing period.'],
  ['Your records stay yours', 'If you leave, we agree a handover with you before anything is deleted.'],
  ['One of our first gyms?', 'Ask about the launch rate when we talk.'],
];

export const pricing: Page = {
  path: '/pricing/',
  weight: 0.9,
  title: 'Pricing: from ₹999 a month, unlimited members | Fitlytix',
  description: 'You pay for the gym, not for each member. Plans from ₹999 a month before GST, 3 months free, no card and no setup fee. Slide to your number of trainers.',
  scripts: ['try'],
  body: `${floor(`<h1>Pay for the gym, not for each member.</h1><p class="lead">Every plan has every member included and starts with 3 months free. No card.</p><div class="price-picker">${picker('h2')}</div>`)}
<section class="part"><div class="wrap"><h2 class="heading">The three plans</h2><div class="plans">${each(PLANS, (plan) => `<div><h3>${plan.name}</h3><p class="soft">${plan.who}</p><p class="price"><span class="from">From</span> <b>${plan.price}</b> <span>${plan.per}</span></p>${ticks([plan.accounts, 'Unlimited members', ...plan.extras])}${button(`/demo/?trainers=${plan.preset}`, 'Book a demo', { kind: 'soft' })}</div>`)}</div>
<p class="after soft">Prices are before GST. A trainer account is anyone who signs in to look after members, admins included.</p></div></section>
<section class="part tight"><div class="wrap two side"><h2 class="stick">Nothing to find out later.</h2><div class="facts">${each(FACTS, ([t, x]) => `<div><h3>${t}</h3><p class="soft">${x}</p></div>`)}</div></div></section>
<section class="part tight"><div class="wrap two q-side"><h2>About the money</h2><div>${questions(pick('How do we pay', 'What counts as a trainer', 'What if we grow', 'Do we have to sign', 'Can we try it'))}<p class="after">${more('/faq/#pricing', 'More about pricing')}</p></div></div></section>
${ending('Start with 3 months free.', 'We’ll show you the app, set up your gym and train your team. You decide about paying after that.')}`,
};
