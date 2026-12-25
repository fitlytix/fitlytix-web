import { icon } from '../icons.ts';
import { each } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';

type Who = 'o' | 't' | 'm';
const NAMES: Record<Who, string> = { o: 'Owners', t: 'Trainers', m: 'Members' };
const GROUPS: [string, string, [string, string, string][]][] = [
  ['running', 'Running the gym', [
    ['Needs you', 'A trainer who left, sessions to mark, members gone quiet, meal plans ending and invites waiting, each with its button.', 'o'],
    ['The whole day at once', 'Every trainer’s sessions on one schedule. Look at everyone, or one person.', 'o'],
    ['Handing members over', 'One member or all of them, with their history. Upcoming sessions and meal plans go along if you want.', 'o'],
    ['Who coached them', 'Each record lists every trainer they’ve had, and until when.', 'o'],
    ['Ending access', 'Takes effect straight away. The members and their records stay.', 'o'],
    ['Attendance', 'Done and missed, for the gym and for each trainer, by month.', 'ot'],
    ['Squad Score', 'Ranks trainers on attendance, steady members and measurements taken, out of 100.', 'o'],
    ['Gone quiet', 'Everyone with no session in the last seven days, with WhatsApp and call beside the name.', 'ot'],
    ['Owner who also trains', 'Switch between the owner’s view and the trainer’s view with one sign-in.', 'o'],
  ]],
  ['sessions', 'Sessions', [
    ['Booking', 'Once, or the same time every week until a date you choose.', 'ot'],
    ['Workouts in turn', 'Push, pull and legs follow one after another through a weekly booking.', 'ot'],
    ['Double bookings', 'You’re told before you book over something, and can go ahead if two people train together.', 'ot'],
    ['Done or missed', 'One tap from the list, with Undo. Anything left unmarked at midnight counts as missed.', 'ot'],
    ['Reminders', 'Before a session, when one changes, and at the end of the day if something isn’t marked.', 'tm'],
  ]],
  ['training', 'During a session', [
    ['Last time’s weight', 'Beside every exercise and already filled in.', 't'],
    ['A tap a set', 'Change the weight or the reps if you need to. The rest timer starts itself.', 't'],
    ['Care first', 'Injuries show before the session starts and at the top of the client’s page.', 't'],
    ['How to do it', 'The exercise’s video, one tap away.', 'tm'],
    ['Finish once', 'Saves the lifts, marks the session done and keeps your note.', 't'],
  ]],
  ['library', 'Workouts and exercises', [
    ['173 exercises', 'Search by name, muscle or equipment. Each has a short video that plays through YouTube.', 'otm'],
    ['Your own exercises', 'Add the ones only your gym does, with your own YouTube link.', 'ot'],
    ['Reusable workouts', 'Build one, use it for everyone, and make a copy when someone needs it different.', 'ot'],
    ['The body in 3D', 'Turn it, zoom in and take it apart by layer. Touch a muscle to get the exercises that train it.', 'otm'],
  ]],
  ['food', 'Food', [
    ['Meal plans', 'A week of meals with targets for calories, protein, carbs and fat. Copy a day to the others.', 'ot'],
    ['Food people here eat', 'Idli, dosa, dal, rajma, chapati and curd are in the library. Add your gym’s own foods too.', 'ot'],
    ['Ticking meals', 'Members tick what they ate, from the first screen. The totals add up by themselves.', 'm'],
    ['Plans that end', 'You’re told before the plan runs out.', 'ot'],
  ]],
  ['progress', 'Progress', [
    ['Getting stronger', 'The lifts that went up over the last five sessions, and by how much.', 'tm'],
    ['Body', 'Weight, body fat, BMI and measurements from shoulders to calves, drawn over time.', 'tm'],
    ['Streaks and training days', 'How many weeks in a row, and which days someone really turns up.', 'tm'],
    ['Diary', 'Sessions, meals and notes day by day, with search.', 'tm'],
  ]],
  ['phone', 'On your phone', [
    ['Android and iPhone', 'Nobody needs a computer.', 'otm'],
    ['One sign-in, several gyms', 'Switch by tapping the gym’s badge.', 'otm'],
    ['Face ID or fingerprint', 'Your phone checks it. We never receive it.', 'otm'],
    ['35 looks', 'Each in white, two-tone or dark, or make one from any colour.', 'otm'],
  ]],
];

export const features: Page = {
  path: '/features/',
  weight: 0.8,
  title: 'Everything the app does | Fitlytix features',
  description: 'Every feature of Fitlytix on one page: sessions, workouts, meal plans, progress, attendance, handing members over and more. Search it or filter by who it’s for.',
  scripts: ['find'],
  body: `${floor('<h1>Everything it does.</h1><p class="lead">One page, nothing hidden behind “and much more”. If it isn’t here, the app doesn’t do it yet.</p>')}
<section class="part tight"><div class="wrap" data-find><div class="finder" hidden data-needs-script><div class="search">${icon('search')}<label class="sr" for="find">Search the features</label><input id="find" type="search" placeholder="Try “protein” or “leaves”" autocomplete="off"></div>
<fieldset class="choices"><legend class="sr">Show what’s for</legend>${each([['', 'Everyone'], ['o', 'Owners'], ['t', 'Trainers'], ['m', 'Members']], ([v, label], i) => `<label><input type="radio" name="who" value="${v}"${i ? '' : ' checked'}><span>${label}</span></label>`)}</fieldset><p class="sr" role="status" data-found></p></div>
${each(GROUPS, ([id, title, list]) => `<section class="feature-group" id="${id}" data-group><h2>${title}</h2><ul>${each(list, ([name, text, who]) => `<li data-item data-who="${who}"><b>${name}</b><p>${text}</p><span class="for">${[...who].map((w) => NAMES[w as Who]).join(', ')}</span></li>`)}</ul></section>`)}
<p class="nothing lead" data-nothing hidden>Nothing by that name. <a href="/demo/">Ask us on a call</a>, and if it’s missing we’d like to know.</p></div></section>
${ending('See it running.', 'A demo gym with trainers, members and six months of sessions already in it.')}`,
};
