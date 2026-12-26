import { button, each, more, phone, questions, reel, ticks, type Step } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import { TELL_MY_GYM } from '../facts.ts';
import { pick } from '../questions.ts';
import { train } from '../try.ts';

const KNOW: Step[] = [
  { title: 'What to be careful with', text: 'Old injuries are the first thing on their page, and you see them again before you start.', shot: 'tmember' },
  { title: 'What has changed', text: 'Karthik is down 7 kg since July. Show them the chart on a day they feel stuck.', shot: 'tprogress' },
  { title: 'Who is slipping away', text: 'Everyone you train, with the day they last came. Message them before they drop out.', shot: 'clients' },
];
const ONCE: [string, string][] = [
  ['Workouts', 'Build one and use it for as many members as you like. Someone needs it a little different? Copy it and change that part.'],
  ['The weekly slots', 'Book Monday, Wednesday and Friday until March in one go. Push, pull and legs take turns by themselves.'],
  ['Meal plans', 'Idli, dosa, dal, chapati: calories, protein, carbs and fat add up as you type. Copy one good day to the whole week.'],
];
const OWNER: [string, string][] = [
  ['They can see', 'Your members and their records, your notes, which sessions happened, and how many of your members train steadily.'],
  ['They can’t see', 'Where you are, your chats, or your work at another gym.'],
  ['Why it helps you', 'If somebody says a session never happened, the record shows that it did.'],
];

export const trainers: Page = {
  path: '/for-trainers/',
  weight: 0.8,
  title: 'For trainers: coach more, write less | Fitlytix',
  description: 'Who is next, what they lifted last time and what to be careful with, on your phone. Tick each set, press Finish, and the session is saved and marked done.',
  scripts: ['try'],
  body: `${opening(`<h1>Coach more. Write less.</h1>
<p class="lead">Who is next, what they lifted last time, and what to be careful with. It is all on your phone, so your eyes stay on the person and not on a notebook.</p>
<div class="row">${button('#try', 'Try a session')}${button(TELL_MY_GYM, 'Tell my gym', { kind: 'soft', icon: 'whatsapp' })}</div>`, `<div class="pair">${phone('today', { eager: true })}${phone('train')}</div>`)}

<section class="part" id="try"><div class="wrap two halves flip"><div class="stack"><h2>Go on, tick a set.</h2><p class="lead">Last time’s weight is already there. Change it if today is a good day, tick each set, and press Finish.</p>
${ticks(['The rest timer starts by itself', 'Not sure how it goes? The video is one tap away', 'Add a set, or a whole exercise, halfway through', 'Finish saves the lifts, your note and the attendance together'])}</div>${train()}</div></section>

<section class="part"><div class="wrap"><div class="heading"><h2>Know them before they walk in.</h2><p class="lead">Even if another trainer looked after them until last week.</p></div>
${reel(KNOW, 'What you know about each member')}</div></section>

<section class="part"><div class="wrap two needs flip"><div><h2>Set it up once. Use it for months.</h2><div class="lines after">${each(ONCE, ([t, x]) => `<div><h3>${t}</h3><p>${x}</p></div>`)}
<div><h3>And the app keeps watch</h3><p>It warns you before you book two people into one slot. Training them together? Carry on. Working at two gyms? One sign-in does for both.</p></div></div></div>
<div class="needs-phone panel rise">${phone('workouts')}</div></div></section>

<section class="part tight"><div class="wrap two side"><div class="stick"><h2>What can the owner see?</h2><p class="lead">A fair question. Here is all of it.</p></div><div class="lines">${each(OWNER, ([t, x]) => `<div><h3>${t}</h3><p>${x}</p></div>`)}</div></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Trainers ask us</h2><div>${questions(pick('Do I write a fresh', 'I coach at two gyms', 'Can I WhatsApp', 'I’m leaving the gym'))}<p class="after">${more('/faq/#trainers', 'More questions from trainers')}</p></div></div></section>
${ending('Do you train on your own?', 'The Studio plan is made for one or two trainers. It is free for 3 months, then from ₹999 a month before GST, with any number of members.', { picture: 'ready' })}`,
};
