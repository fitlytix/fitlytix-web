// The three things you can try on the page. Each reads as a finished picture without scripts; src/client/try.ts brings them to life.
import { icon } from './icons.ts';
import { button, each, ticks } from './parts.ts';
import { PLANS } from './facts.ts';

const initials = (name: string): string => name.split(' ').map((w) => w[0]).join('');
const face = (name: string): string => `<span class="face" aria-hidden="true">${initials(name)}</span>`;

const LEFT_BEHIND: [string, string][] = [
  ['Gautam Shetty', 'Post-injury rebuild'], ['Harish Kannan', 'Recomposition'], ['Ishita Bose', 'General fitness and mobility'], ['Megha Varma', 'Marathon prep'], ['Sameer Ali', 'Build lean muscle'],
];
const STAYING: [string, number][] = [['Meera Krishnan', 5], ['Divya Ramesh', 6], ['Rohan Pillai', 5]];

/** A trainer has left. Hand five members to somebody else. The numbers are what the app moves at the demo gym. */
export const handover = (): string => `<div class="hand card" data-hand>
<div class="hand-from"><h3>Sanjay Iyer</h3><p class="soft">Left the gym. <span data-hand-left>5 members still with them.</span></p>
<ul class="people">${each(LEFT_BEHIND, ([name, goal], i) => `<li data-member style="view-transition-name:member-${i}">${face(name)}<span><b>${name}</b><small>${goal}</small></span></li>`)}</ul></div>
<div class="hand-to"><fieldset class="who"><legend>Who takes over?</legend>${each(STAYING, ([name, n], i) => `<div class="who-one"><label class="who-row"><input type="radio" name="hand-to" value="${name}" data-count="${n}"${i ? '' : ' checked'}>${face(name)}<span><b>${name}</b><small><span data-n>${n}</span> members</small></span><span class="dot" aria-hidden="true"></span></label><ul class="people small-people" data-gets hidden></ul></div>`)}</fieldset>
<button class="btn go wide" type="button" data-hand-go>Hand over 5 members</button>
<div class="hand-done" data-hand-done hidden tabindex="-1">${ticks(['40 upcoming sessions moved. Same days, same times.', '5 meal plans kept going.', 'Every past session, note and measurement went along.', 'Sanjay can no longer open their records.'])}
<button class="more" type="button" data-hand-again>${icon('swap', 18)}Start again</button></div></div></div>`;

/** One exercise in session mode, as the app shows it. */
export const train = (): string => `<div class="train floor" data-train>
<div class="train-in"><div class="train-top"><b>Karthik Nair</b><span class="soft">Push Day</span></div>
<div class="bar" aria-hidden="true"><i data-bar></i></div>
<h3>Bench Press</h3><p class="soft">4 × 6 · 2 min rest</p><p><b>Last time: 4 × 6 at 67.5 kg</b> <span class="soft">Mon 21 Dec</span></p>
<div class="step big-step" role="group" aria-label="Weight in kilograms"><button type="button" data-kg="-2.5" aria-label="2.5 kilograms less">${icon('minus', 20)}</button><output data-weight>67.5</output><span class="soft">kg</span><button type="button" data-kg="2.5" aria-label="2.5 kilograms more">${icon('plus', 20)}</button></div>
<p class="train-count"><b>Reps</b><span class="soft" data-count-sets>0 of 4 sets</span></p>
<ol class="sets">${each([1, 2, 3, 4], (n) => `<li><span class="set-n" aria-hidden="true">${n}</span><div class="step" role="group" aria-label="Reps in set ${n}"><button type="button" data-rep="-1" aria-label="One less in set ${n}">${icon('minus', 18)}</button><output data-reps>6</output><button type="button" data-rep="1" aria-label="One more in set ${n}">${icon('plus', 18)}</button></div><button class="set-tick" type="button" aria-pressed="false" data-set aria-label="Set ${n} done">${icon('check', 22)}</button></li>`)}</ol></div>
<div class="train-foot"><p class="rest" data-rest hidden><span>Rest <b data-clock>2:00</b></span><button type="button" class="btn soft small" data-skip>Skip</button></p>
<button class="btn soft wide" type="button" data-finish>Finish</button></div>
<div class="train-done" data-train-done hidden tabindex="-1"><span class="big-tick">${icon('check', 40)}</span><h3>On the record</h3><p data-sum></p><p class="soft">Saved to Karthik’s history and marked done. It’s on Karthik’s phone too.</p><button class="btn soft" type="button" data-again>Do it again</button></div>
<p class="sr" role="status" data-say></p></div>`;

/** Slide to your number of trainers and see the plan. Without scripts it lists all three. `h` keeps the page's headings in order. */
export const picker = (h: 'h2' | 'h3' = 'h3'): string => `<div class="picker" data-picker>
<div class="picker-ask"><label for="how-many" class="big">How many trainers?</label><p class="soft">Count everyone who’ll sign in to look after members, admins too.</p>
<div class="slide" hidden data-needs-script><output class="huge" for="how-many" data-many>4</output><input id="how-many" type="range" min="1" max="11" value="4"><p class="slide-ends soft" aria-hidden="true"><span>1</span><span>More than 10</span></p>
<label class="tick"><input type="checkbox" data-sites><span>We have more than one location</span></label></div></div>
<div class="picker-plans" aria-live="polite">${each(PLANS, (plan) => `<div class="card plan" data-plan="${plan.id}"><${h} class="as-h3">${plan.name}</${h}><p class="price"><span class="from">From</span> <b>${plan.price}</b> <span>${plan.per}</span></p><p class="soft">${plan.accounts}. Unlimited members.</p>${button(`/demo/?trainers=${plan.preset}`, 'Book a demo')}</div>`)}
<div class="card plan" data-plan="more" hidden><${h} class="as-h3">Let’s talk</${h}><p class="price"><b>10+</b></p><p class="soft">More than 10 trainers under one roof. Tell us how you run and we’ll agree a price before you decide anything.</p>${button('/demo/?trainers=large', 'Book a demo')}</div></div></div>`;
