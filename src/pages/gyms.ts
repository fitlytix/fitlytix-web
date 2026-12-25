import { button, each, more, peek, phone, questions, ticks } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';
import { pick } from '../questions.ts';
import { handover } from '../try.ts';

const NEEDS: [string, string][] = [
  ['A trainer has left, and members are still with them', 'Hand them over from the same line.'],
  ['Sessions nobody has marked', 'See whose they are. Mark them yourself or leave it to the trainer. Anything unmarked at midnight counts as missed.'],
  ['Members who have gone quiet', 'No session in seven days, longest first. Message or call without looking for the number.'],
  ['Meal plans about to end', 'So nobody opens the app to an empty day.'],
  ['Invites still waiting', 'See who hasn’t joined yet, or cancel one that went to the wrong address.'],
];
type Can = 'yes' | 'own' | 'no';
const SEES: [string, Can, Can, Can][] = [
  ['Every trainer at the gym', 'yes', 'no', 'no'], ['Every member at the gym', 'yes', 'own', 'no'], ['Sessions, workouts and meal plans', 'yes', 'own', 'own'], ['Health notes, injuries and measurements', 'yes', 'own', 'own'], ['Trainer rankings', 'yes', 'no', 'no'], ['Anything at another gym', 'no', 'no', 'no'],
];
const CAN: Record<Can, string> = { yes: 'All', own: 'Only their own', no: 'No' };

export const gyms: Page = {
  path: '/for-gyms/',
  weight: 0.9,
  title: 'For gym owners: keep every member and every record | Fitlytix',
  description: 'See the whole gym from your phone: who trained, who’s gone quiet, and what needs you today. When a trainer leaves, their members and records stay with you.',
  scripts: ['try'],
  hero: 'needs',
  body: `${floor(`<div class="two with-phone"><div><h1>Run the gym. <br>Stop chasing.</h1>
<p class="lead">Who trained, who didn’t, who needs a call and which trainer needs a hand. It’s on your phone before you ask.</p>
<div class="row">${button('/demo/', 'Book a demo')}${button('/pricing/', 'See pricing', { kind: 'soft' })}</div></div>
${phone('needs', 'The owner’s home screen. Needs you: Sanjay Iyer has left with 5 members, 4 sessions to mark, 2 members gone quiet.', { eager: true })}</div>`, 'sink')}

<section class="part"><div class="wrap two side"><div class="stick"><h2>It starts with what needs you.</h2><p class="lead">Not a wall of charts. The things that go wrong when nobody is looking, each with the button that fixes it.</p></div>
<div class="lines">${each(NEEDS, ([title, text]) => `<div><h3>${title}</h3><p>${text}</p></div>`)}</div></div></section>

<section class="part leaving" id="leaving"><div class="wrap"><div class="heading"><h2>The day a trainer leaves</h2><p class="lead">It used to cost you members. Now it takes three steps, and you do them yourself.</p></div>
<ol class="three"><li>${peek('needs', 'Needs you: Sanjay Iyer has left, 5 members still with them, with a Hand over button.', 59)}<h3>End their access</h3><p class="soft">It stops straight away. The members show up on your home screen, waiting for someone.</p></li>
<li>${peek('hand1', 'Choosing who takes over Sanjay’s five members.', 104)}<h3>Choose who takes over</h3><p class="soft">All of them to one trainer, or a few to each.</p></li>
<li>${peek('hand2', '5 clients to Meera: move 40 upcoming sessions too, keep 5 meal plans going, all past sessions, notes and measurements move with them.', 112)}<h3>Decide what goes along</h3><p class="soft">Every past session, note and measurement always does. Upcoming sessions and meal plans are your call.</p></li></ol>
<p class="lead try-line">Try it with our demo gym’s members.</p>${handover()}
<div class="two with-phone coached"><div class="stack"><h2>Every record knows who coached it.</h2><p class="lead">Karthik was with Sanjay until 14 September and has been with Arjun since. The dates stay on the record, and so does everything they did together, so the next trainer never starts from nothing.</p></div>${peek('coached', 'Karthik’s record. Trainer: Arjun Venkatesh since 14 September, Sanjay Iyer until 14 September.', 143)}</div></div></section>

<section class="floor band"><div class="wrap two halves"><div class="stack"><h2>Three in four sessions happened. See why.</h2><p class="lead">Attendance for the gym and for each trainer, for this month or the last six. Look at everyone at once, or one trainer at a time.</p>
${ticks(['Squad Score ranks trainers on attendance, steady members and measurements taken. It’s worked out month by month, so one good week can’t hide a quiet one.', 'Members ranked by who is on pace for ten sessions a month', 'Anyone quiet for seven days or more, with WhatsApp and call beside the name'])}</div>
<div class="pair-of-phones">${phone('analytics', 'Attendance this month: 263 sessions, 198 done, 65 missed, 75 percent, with each trainer’s share.')}${phone('rankings', 'Trainers ranked by Squad Score, from Arjun Venkatesh with 90 to Rohan Pillai with 64.')}</div></div></section>

<section class="part" id="who-sees-what"><div class="wrap"><div class="heading"><h2>Who sees what</h2><p class="lead">The database decides this, not only the screen. Nobody can get round it by poking at the app.</p></div>
<section class="scroll" tabindex="0" aria-label="Who sees what"><table><thead><tr><td></td><th scope="col">Owner</th><th scope="col">Trainer</th><th scope="col">Member</th></tr></thead><tbody>${each(SEES, ([what, ...can]) => `<tr><th scope="row">${what}</th>${each(can, (c) => `<td class="${c}">${CAN[c]}</td>`)}</tr>`)}</tbody></table></section></div></section>

<section class="part tight" id="data"><div class="wrap two side"><h2 class="stick">Your records are yours.</h2><div class="lines"><div><h3>They belong to the gym</h3><p>Not to a trainer, and not to us. We never sell data, advertise with it or train AI models on it.</p></div>
<div><h3>Leave whenever you like</h3><p>Stop at the end of any billing period. We agree a handover of your records with you before anything is deleted.</p></div>
<div><h3>Members can leave too</h3><p>Anyone can <a href="/delete-account/">delete their account</a> from the app or this site. The sessions that took place stay in your count, without their name.</p></div></div></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Owners ask</h2><div>${questions(pick('What happens when a trainer', 'I’m the owner and I also', 'We have more than one branch', 'My trainers aren’t', 'How long does setup'))}<p class="after">${more('/faq/#owners', 'More questions from owners')}</p></div></div></section>
${ending('See it with your own questions.', 'Bring the thing that annoys you most about running the gym. We’ll show you how it works in the app, or tell you that it doesn’t.')}`,
};
