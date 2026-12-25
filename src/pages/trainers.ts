import { button, each, more, peek, phone, questions, ticks } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';
import { TELL_MY_GYM } from '../facts.ts';
import { pick } from '../questions.ts';
import { train } from '../try.ts';

const OWNER_SEES: [string, string][] = [
  ['They see', 'Your clients and their records, including your notes. Which sessions were done or missed, how many of your clients train steadily, and whether measurements are being taken.'],
  ['They can’t see', 'Where you are, your chats with clients, or anything from another gym you work at.'],
  ['What it’s for', 'If a client says they were here and the register says they weren’t, it’s on the record. That protects you as much as the gym.'],
];

export const trainers: Page = {
  path: '/for-trainers/',
  weight: 0.8,
  title: 'For trainers: know who’s next and what they lifted | Fitlytix',
  description: 'Your day, your clients and last time’s weights on your phone. Tap once a set, finish, and the session is saved, marked and on the client’s record.',
  scripts: ['try'],
  hero: 'today',
  body: `${floor(`<div class="two with-phone"><div><h1>Walk onto the floor already knowing.</h1>
<p class="lead">Who’s next, what they lifted last time and what to be careful with. It’s on your phone before they’ve tied their laces.</p>
<div class="row">${button('#try', 'Try a session')}${button(TELL_MY_GYM, 'Tell my gym', { kind: 'soft', icon: 'whatsapp' })}</div></div>
${phone('today', 'A trainer’s home screen: Karthik Nair on the floor now, 10 minutes left, Push Day, take care of an old right shoulder impingement.', { eager: true })}</div>`, 'sink')}

<section class="part" id="try"><div class="wrap two halves flip"><div class="stack"><h2>One tap a set.</h2><p class="lead">Last time’s weight is already there. Change it if today’s a good day. Tick the set, and the rest timer starts itself.</p>
${ticks(['The next exercise is one tap away, with a video if they need to see it', 'Add an exercise or an extra set halfway through', 'The screen stays on for the whole session', 'Finish, and it’s saved, marked done, with a note if you want one'])}</div>${train()}</div></section>

<section class="floor band"><div class="wrap"><div class="heading"><h2>Every client, all of it, in one place.</h2><p class="lead">Even the ones who were with someone else until last week.</p></div>
<div class="gallery">${each([
    ['member', 'Karthik’s record: be careful with an old right shoulder impingement, 9 of the last 10 sessions done, and what’s coming up.', 'Injuries first', 'The first thing on the page, and again before you start.', 0],
    ['progress', 'Karthik’s weight falling from 76.2 to 69.2 kg since July.', 'Seven kilos since July', 'Weight, body fat and measurements, drawn for you. Show it to them on a bad day.', 0],
    ['diary', 'Karthik’s diary, day by day: meals eaten, the exercises in each session, and notes.', 'What happened, day by day', 'Sessions, meals and notes together, and you can search them.', 0],
    ['exercises', 'The exercise library with search and filters.', '173 exercises, with videos', 'Search by muscle or equipment. Add your gym’s own.', 0],
  ] as const, ([name, alt, title, text, from]) => `<div>${peek(name, alt, from)}<h3>${title}</h3><p class="soft">${text}</p></div>`)}</div></div></section>

<section class="part"><div class="wrap two side"><div class="stick"><h2>Write it once.</h2></div><div class="lines">
<div><h3>Workouts</h3><p>Build one and use it for as many clients as you like. Make a copy when someone needs it different.</p></div>
<div><h3>Every week, the same time</h3><p>Book Monday, Wednesday and Friday until March in one go. Push, pull and legs can follow one after another by themselves.</p></div>
<div><h3>Meal plans</h3><p>Real food, from idli to egg bhurji, with calories, protein, carbs and fat added up as you go. Copy a good day to the rest of the week.</p></div>
<div><h3>Double bookings</h3><p>You’re told before you book over something. Training two people together? Carry on.</p></div>
<div><h3>More than one gym</h3><p>One sign-in for all of them. You see the clients of the gym you’re in.</p></div></div></div></section>

<section class="part tight"><div class="wrap two side"><div class="stick"><h2>“Is this for watching me?”</h2><p class="lead">Fair question. Here’s all of it.</p></div><div class="lines">${each(OWNER_SEES, ([t, x]) => `<div><h3>${t}</h3><p>${x}</p></div>`)}</div></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Trainers ask</h2><div>${questions(pick('Do I have to write', 'Can I work at more', 'Can I message a client', 'I’m a trainer and I’m leaving'))}<p class="after">${more('/faq/#trainers', 'More questions from trainers')}</p></div></div></section>
${ending('Working for yourself?', 'Studio is made for one or two trainers. Three months free, then from ₹999 a month before GST, however many clients you have.')}`,
};
