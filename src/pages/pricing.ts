import { button, each, more, questions, ticks } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import { PLANS } from '../facts.ts';
import { pick } from '../questions.ts';
import { picker } from '../try.ts';

const FACTS: [string, string][] = [
  ['No setup fee', 'We do the setup and teach your team. It costs nothing extra.'],
  ['Members are never counted', 'Fifty join this month? You still pay the same.'],
  ['Their app is included', 'Members get their workouts, food and progress on every plan.'],
  ['No lock-in', 'Pay by the month, or by the year if you like. Stop when the time you paid for is over.'],
  ['You keep your records', 'If you stop, we first settle how you get them. Only then do we delete anything.'],
  ['Among the first gyms?', 'There may be a launch rate for you. Ask us on the call.'],
];

export const pricing: Page = {
  path: '/pricing/',
  weight: 0.9,
  title: 'Pricing: from ₹999 a month, any number of members | Fitlytix',
  description: 'The price depends on your trainers, never on your members. From ₹999 a month before GST, with 3 months free, no card and no setup fee. Find yours in one slide.',
  scripts: ['try'],
  body: `${opening('<h1>Add 100 members.<br>Pay the same.</h1><p class="lead">Your price depends on how many trainers you have. Members are never counted. The first 3 months are free, and we don’t ask for a card.</p>', '', 'middle')}
<section class="part-picker"><div class="wrap"><div class="panel pad">${picker('h2')}</div></div></section>
<section class="part"><div class="wrap"><h2 class="heading">What you get</h2><div class="plans">${each(PLANS, (plan) => `<div class="card"><h3>${plan.name}</h3><p class="soft">${plan.who}</p><p class="price"><span class="from">From</span> <b>${plan.price}</b> <span>${plan.per}</span></p>${ticks([plan.accounts, 'Any number of members', ...plan.extras])}${button(`/demo/?trainers=${plan.preset}`, 'Book a demo', { kind: 'soft' })}</div>`)}</div>
<p class="after soft">GST comes on top of these prices. A trainer is anyone who signs in to look after members, so admins count too.</p></div></section>
<section class="part tight"><div class="wrap"><h2 class="heading">No surprises later.</h2><div class="facts">${each(FACTS, ([t, x]) => `<div><h3>${t}</h3><p class="soft">${x}</p></div>`)}</div></div></section>
<section class="part tight"><div class="wrap two q-side"><h2>About the money</h2><div>${questions(pick('How do we pay', 'Who counts as a trainer', 'What if we hire', 'Are we locked in', 'Can I see it before'))}<p class="after">${more('/faq/#pricing', 'More about the price')}</p></div></div></section>
${ending('Start free. Decide later.', 'See the app first. Then we set up your gym and teach your team, and you have 3 months before you decide about paying.', { picture: 'ready' })}`,
};
