import { icon, type IconName } from '../icons.ts';
import { button, each, face, more, phone, questions, reel, type Step } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import { pick } from '../questions.ts';

const NEEDS: [IconName, string, string][] = [
  ['clock', 'Someone stopped coming', 'No session for seven days. WhatsApp or call them from the same line.'],
  ['check', 'A session nobody marked', 'Mark it done or missed. If nobody does, it counts as missed at midnight.'],
  ['people', 'A trainer left', 'Their members stay at the top of your list until each one has a new trainer.'],
  ['food', 'A meal plan is ending', 'Get the next one made before the member opens an empty page.'],
  ['mail', 'An invite is still waiting', 'See who hasn’t joined yet. Cancel it if the email address was wrong.'],
];
const LEAVING: Step[] = [
  { when: 'Step 1', title: 'End their access', text: 'It stops at once. Their members stay with you and wait for a new trainer.', shot: 'needs' },
  { when: 'Step 2', title: 'Pick who takes over', text: 'Give everyone to one trainer, or share them out.', shot: 'hand1' },
  { when: 'Step 3', title: 'Move what is booked', text: 'Old sessions, notes and measurements always move. You decide about booked sessions and meal plans.', shot: 'hand2' },
];
type Can = 'yes' | 'own' | 'no';
const SEES: [string, Can, Can, Can][] = [
  ['Every trainer', 'yes', 'no', 'no'], ['Every member', 'yes', 'own', 'no'], ['Sessions, workouts, meal plans', 'yes', 'own', 'own'], ['Injuries and measurements', 'yes', 'own', 'own'], ['How trainers rank', 'yes', 'no', 'no'], ['Anything at another gym', 'no', 'no', 'no'],
];
const CAN: Record<Can, string> = { yes: 'Yes', own: 'Their own', no: 'No' };

export const gyms: Page = {
  path: '/for-gyms/',
  weight: 0.9,
  title: 'For gym owners: see your whole gym on your phone | Fitlytix',
  description: 'Who trained today, who stopped coming and what needs you, all on your phone. And when a trainer leaves, the members and their records stay with your gym.',
  body: `${opening(`<h1>Know your gym without being there.</h1>
<p class="lead">Who trained today, who stopped coming, and what needs you. It is all on your phone, even on your day off.</p>
<div class="row">${button('/demo/', 'Book a demo')}${button('/pricing/', 'See the price', { kind: 'soft' })}</div>`, `<div class="pair">${phone('owner', { eager: true })}${phone('schedule', { eager: true })}</div>`)}

<section class="part"><div class="wrap two needs flip"><div><h2>It tells you what needs you.</h2><p class="lead after">Five things slip in a busy gym. The app watches for all of them, and puts the fix right next to each one.</p>
<ul class="fixes">${each(NEEDS, ([name, title, text]) => `<li>${icon(name)}<div><h3>${title}</h3><p>${text}</p></div></li>`)}</ul></div>
<div class="needs-phone panel rise">${phone('needs')}</div></div></section>

<section class="part" id="leaving"><div class="wrap"><div class="heading"><h2>A trainer leaves.<br>You keep the members.</h2><p class="lead">You do it yourself, in three steps, from your phone.</p></div>
${reel(LEAVING, 'What to do when a trainer leaves')}
<div class="both panel"><div class="both-faces" aria-hidden="true">${face('sanjay', 'gone')}${icon('next')}${face('arjun')}</div><div><h3>The new trainer knows the whole story</h3><p class="soft">Karthik trained with Sanjay until 14 September, and with Arjun since. Both names stay on the record, along with everything they did.</p></div></div></div></section>

<section class="part"><div class="wrap two halves flip"><div class="stack"><h2>See how each trainer is doing.</h2><p class="lead">Which sessions happened, which were missed, and whose members keep coming. Look at this month, or at the last six.</p>
<p><b>Squad Score</b> puts it in one number out of 100. It counts attendance, members who train steadily, and measurements taken on time.</p></div>
<div class="pair">${phone('rankings')}${phone('numbers')}</div></div></section>

<section class="part" id="who-sees-what"><div class="wrap two side"><div class="stick"><h2>Who can see what</h2><p class="lead">Trainers see their own members. Members see themselves. The lock is in the database, so there is no way round it.</p></div>
<section class="scroll" tabindex="0" aria-label="Who can see what"><table><thead><tr><td></td><th scope="col">Owner</th><th scope="col">Trainer</th><th scope="col">Member</th></tr></thead><tbody>${each(SEES, ([what, ...can]) => `<tr><th scope="row">${what}</th>${each(can, (c) => `<td class="${c}">${c === 'yes' ? icon('check', 18) : ''}${CAN[c]}</td>`)}</tr>`)}</tbody></table></section></div></section>

<section class="part tight" id="data"><div class="wrap two side"><h2 class="stick">The records are yours.</h2><div class="lines"><div><h3>They belong to your gym</h3><p>No trainer can take them along. And we never sell them, use them for ads, or train AI on them.</p></div>
<div><h3>You can stop when you want</h3><p>When the time you paid for is over, you’re free. First we settle how you get your records, and only then do we delete them.</p></div>
<div><h3>Members can leave too</h3><p>Anyone can <a href="/delete-account/">delete their account</a>, in the app or on this site. Sessions that happened still count for your gym, without the name.</p></div></div></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Owners ask us</h2><div>${questions(pick('I train people too', 'We run several locations', 'My trainers aren’t', 'When can we start'))}<p class="after">${more('/faq/#owners', 'More questions from owners')}</p></div></div></section>
${ending('Bring your hardest question.', 'Tell us the most annoying part of running your gym. We’ll show you how the app deals with it, or tell you honestly that it doesn’t.', { picture: 'help' })}`,
};
