import { icon } from '../icons.ts';
import { each, phone } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import type { Screen } from '../screens.ts';

type Who = 'o' | 't' | 'm';
const NAMES: Record<Who, string> = { o: 'Owners', t: 'Trainers', m: 'Members' };
const GROUPS: [string, string, Screen, [string, string, string][]][] = [
  ['running', 'Running the gym', 'owner', [
    ['What needs you', 'Everything that waits for you, on the first screen, with the fix beside it.', 'o'],
    ['Today at a glance', 'Every session of every trainer: done, on now and still to come.', 'o'],
    ['Moving members', 'Give one member, or all of them, to another trainer. The history goes along.', 'o'],
    ['Every trainer on record', 'A member’s page shows who trained them, and until when.', 'o'],
    ['Ending access', 'One tap when a trainer leaves. The members stay with you.', 'o'],
    ['Attendance', 'Sessions done and missed, for the gym and for each trainer.', 'ot'],
    ['Squad Score', 'Ranks trainers out of 100, on attendance, steady members and measurements.', 'o'],
    ['Who stopped coming', 'Seven days without a session and the name shows up, with WhatsApp and call beside it.', 'ot'],
    ['Owner and trainer in one', 'You train people too? Switch sides with one sign-in.', 'o'],
  ]],
  ['sessions', 'Sessions', 'schedule', [
    ['Booking', 'Once, or every week until the date you pick.', 'ot'],
    ['Workouts that take turns', 'Push, pull, legs, and round again, week after week.', 'ot'],
    ['Double bookings', 'The app warns you. If two people train together, go ahead.', 'ot'],
    ['Done or missed', 'One tap, and you can undo it. What nobody marks counts as missed at midnight.', 'ot'],
    ['Reminders', 'Before a session, when it changes, and in the evening if something isn’t marked.', 'tm'],
  ]],
  ['training', 'During a workout', 'train', [
    ['Last time’s weight', 'Already filled in, for every exercise.', 't'],
    ['One tap for each set', 'Change the weight or the reps when you need to. The rest timer starts by itself.', 't'],
    ['Old injuries', 'You see them before you start, and at the top of the member’s page.', 't'],
    ['How to do it', 'A short video of the exercise, one tap away.', 'tm'],
    ['Finish', 'Saves the lifts, your note and the attendance in one go.', 't'],
  ]],
  ['library', 'Workouts and exercises', 'exercises', [
    ['173 exercises', 'Search by name, muscle or equipment. Each one has a short YouTube video.', 'otm'],
    ['Your own exercises', 'Add what only your gym does, with your own YouTube link.', 'ot'],
    ['Workouts you can reuse', 'Write one, use it for many, and copy it when someone needs a change.', 'ot'],
    ['The 3D body', 'Turn it, zoom in, go deeper, and tap a muscle to see what trains it.', 'otm'],
  ]],
  ['food', 'Food', 'food', [
    ['Meal plans', 'A whole week, with targets for calories, protein, carbs and fat. Copy one day to the others.', 'ot'],
    ['Food you know', 'Idli, dosa, dal, rajma, chapati and curd are all in there. Add your own foods too.', 'ot'],
    ['Ticking meals', 'Members tick what they ate, and the day adds itself up.', 'm'],
    ['Plans that run out', 'You hear about it before the last day.', 'ot'],
  ]],
  ['progress', 'Progress', 'stronger', [
    ['Getting stronger', 'Which lifts went up over the last five sessions, and by how much.', 'tm'],
    ['Body', 'Weight, body fat, BMI and measurements from shoulders to calves, as charts.', 'tm'],
    ['Streaks', 'How many weeks in a row, and which days are really training days.', 'tm'],
    ['Diary', 'Every session, meal and note, day by day, with search.', 'tm'],
  ]],
  ['phone', 'On your phone', 'looks', [
    ['Android and iPhone', 'You don’t need a computer for any of it.', 'otm'],
    ['Several gyms, one sign-in', 'Tap the gym’s badge to switch.', 'otm'],
    ['Face ID or fingerprint', 'Your phone checks it. We never receive it.', 'otm'],
    ['35 colours', 'Each one in white, two-tone or dark. Or mix your own.', 'otm'],
  ]],
];

export const features: Page = {
  path: '/features/',
  weight: 0.8,
  title: 'Everything in the app | Fitlytix features',
  description: 'All of Fitlytix on one page: sessions, workouts, meal plans, progress, attendance, moving members to a new trainer and more. Search it, or see what is for you.',
  scripts: ['find'],
  body: `${opening('<h1>Everything in the app.</h1><p class="lead">In plain words, on one page. If it isn’t here, the app doesn’t do it yet.</p>', '', 'middle')}
<section class="features"><div class="wrap" data-find><div class="finder" hidden data-needs-script><div class="search">${icon('search')}<label class="sr" for="find">Search the features</label><input id="find" type="search" placeholder="Try “protein” or “leaves”" autocomplete="off"></div>
<fieldset class="choices"><legend class="sr">Show what is for</legend>${each([['', 'Everyone'], ['o', 'Owners'], ['t', 'Trainers'], ['m', 'Members']], ([v, label], i) => `<label><input type="radio" name="who" value="${v}"${i ? '' : ' checked'}><span>${label}</span></label>`)}</fieldset><p class="sr" role="status" data-found></p></div>
${each(GROUPS, ([id, title, shot, list]) => `<section class="feature-group panel" id="${id}" data-group data-fold><div class="feature-words"><h2>${title}</h2><ul>${each(list, ([name, text, who]) => `<li data-item data-who="${who}"><b>${name}</b><p>${text}</p><span class="for">${[...who].map((w) => NAMES[w as Who]).join(', ')}</span></li>`)}</ul></div><div class="feature-phone rise">${phone(shot)}</div></section>`)}
<p class="nothing lead" data-nothing hidden>Nothing by that name. <a href="/demo/">Ask us on a call</a>. If it’s missing, we’d like to know.</p></div></section>
${ending('Now see it moving.', 'We open a demo gym with trainers, members and six months of sessions in it, and show you whatever you ask for.')}`,
};
