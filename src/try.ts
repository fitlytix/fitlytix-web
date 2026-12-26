// The things you can try on the page. Each reads as a finished picture without scripts; src/client brings them to life.
import { icon } from './icons.ts';
import { button, each, face, ticks, type Face } from './parts.ts';
import { PLANS } from './facts.ts';
import { LOOKS } from './looks.ts';
import { ALL, QUIET } from './quiet.ts';

/** The little gym. Two of its members have stopped coming: say hi, and watch them come back. */
export const gym = (): string => `<div class="gym" data-gym data-script="{{gym.js}}" data-people="{{assets/gym/people.bin}}">
<div class="gym-box">${each(LOOKS, ({ id }, i) => `<picture class="in-${id}"><source media="(min-width: 900px)" srcset="/assets/gym/${id}/wide-1000.avif 1000w, /assets/gym/${id}/wide-2000.avif 2000w" sizes="960px"><img src="/assets/gym/${id}/tall-800.avif" srcset="/assets/gym/${id}/tall-800.avif 800w, /assets/gym/${id}/tall-1200.avif 1200w" sizes="100vw" width="400" height="440" alt="A small gym in 3D, built round a big phone that shows Fitlytix. Members train with their trainers. Two people stand outside it, faded: they have stopped coming."${i ? ' loading="lazy"' : ' fetchpriority="high"'}></picture>`)}
<canvas hidden aria-hidden="true"></canvas>
<div class="tags" hidden data-needs-script>${each(QUIET, ({ name, days }) => `<button class="tag tag-${name.toLowerCase()}" type="button" data-call="${name}"><span><b>${name}</b><small>${days} days away</small></span><span class="tag-end">${icon('whatsapp', 18)}<span data-tag-end>Say hi</span></span></button>`)}</div></div>
<div class="gym-say" aria-live="polite"><p class="gym-count"><b data-gym-count>${ALL - QUIET.length}</b> of ${ALL}<span>members trained this week</span></p>
<p class="gym-line" data-gym-line>Two have stopped coming. <span class="needs-3d">Tap one and say hi.</span></p>
<div class="chat" data-gym-chat hidden><p data-gym-message></p><small>${icon('whatsapp', 16)}The app writes it. You press send.</small></div>
<button class="more" type="button" data-gym-again hidden>${icon('swap', 18)}Play it again</button></div></div>`;

/** Five of the app's colours. Tapping one changes the whole site: src/client/site.ts. */
export const swatches = (): string => `<div class="swatches" role="group" aria-label="Pick a colour" hidden data-needs-script>${each(LOOKS, (l, i) => `<button type="button" data-wear="${l.id}" aria-pressed="${!i}" style="--b:${l.f.bg};--t:${l.f.to};--h:${l.p.bright};--s:${l.p.surface};--g:${l.p.bg};--l:${l.p.line}"><span class="swatch" aria-hidden="true"><i></i></span><b>${l.name}</b><small>${l.kind}</small></button>`)}</div>`;

const LEFT_BEHIND: [string, Face][] = [['Gautam', 'gautam'], ['Harish', 'harish'], ['Ishita', 'ishita'], ['Megha', 'megha'], ['Sameer', 'sameer']];
const STAYING: [string, Face, number][] = [['Meera Krishnan', 'meera', 5], ['Divya Ramesh', 'divya', 6], ['Rohan Pillai', 'rohan', 5]];

/** A trainer has left. Hand five members to somebody else. The numbers are what the app moves at the demo gym. */
export const handover = (): string => `<div class="hand card" data-hand>
<div class="hand-from"><div class="hand-who">${face('sanjay', 'gone')}<div><p class="as-h3">Sanjay Iyer</p><p class="soft">Has left the gym</p></div></div>
<p class="hand-left" data-hand-left>5 members need a new trainer</p>
<ul class="people">${each(LEFT_BEHIND, ([name, id]) => `<li data-member>${face(id)}<b>${name}</b></li>`)}</ul></div>
<div class="hand-to"><fieldset class="takers"><legend>Who takes over?</legend>${each(STAYING, ([name, id, n], i) => `<div class="taker"><label><input type="radio" name="hand-to" value="${name}" data-count="${n}"${i ? '' : ' checked'}>${face(id)}<span><b>${name}</b><small><span data-n>${n}</span> members</small></span><span class="dot" aria-hidden="true"></span></label><ul class="got" data-gets hidden></ul></div>`)}</fieldset>
<button class="btn go wide" type="button" data-hand-go>Move all 5 members</button></div>
<div class="hand-done" data-hand-done hidden tabindex="-1">${ticks(['Their old sessions, notes and measurements moved too', '40 booked sessions keep their day and time', '5 meal plans carry on', 'Sanjay can’t open any of it now'])}
<button class="more" type="button" data-hand-again>${icon('swap', 18)}Start again</button></div></div>`;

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
<div class="train-done" data-train-done hidden tabindex="-1"><span class="big-tick">${icon('check', 40)}</span><h3>Saved</h3><p data-sum></p><p class="soft">The session is marked done, and Karthik can see it already.</p><button class="btn soft" type="button" data-again>Do it again</button></div>
<p class="sr" role="status" data-say></p></div>`;

const TEAM: Face[] = ['arjun', 'divya', 'meera', 'rohan', 'kavitha', 'karthik', 'ishita', 'gautam', 'megha', 'harish'];
/** Slide to your number of trainers and see the plan. Without scripts it lists all three. `h` keeps the page's headings in order. */
export const picker = (h: 'h2' | 'h3' = 'h3'): string => `<div class="picker" data-picker>
<div class="picker-ask"><div hidden data-needs-script><p class="many"><output class="huge" for="how-many" data-many>4</output> <label for="how-many">trainers</label></p>
<div class="team" aria-hidden="true">${each(TEAM, (f, i) => face(f, i < 4 ? 'in' : ''))}<b class="team-more" data-team-more hidden>+</b></div>
<div class="slide"><input id="how-many" type="range" min="1" max="11" value="4"></div>
<label class="tick"><input type="checkbox" data-sites><span>We have several locations</span></label></div>
<p class="small">Count everyone who signs in to look after members, admins too.</p></div>
<div class="picker-plans" aria-live="polite">${each(PLANS, (plan) => `<div class="card plan" data-plan="${plan.id}"><${h} class="as-h3">${plan.name}</${h}><p class="price"><span class="from">From</span> <b>${plan.price}</b> <span>${plan.per}</span></p><p class="soft">${plan.accounts}, any number of members.</p>${button(`/demo/?trainers=${plan.preset}`, 'Book a demo')}<p class="small">First 3 months free. GST is extra.</p></div>`)}
<div class="card plan" data-plan="more" hidden><${h} class="as-h3">Let’s talk</${h}><p class="price"><b>Just ask</b></p><p class="soft">A team this big in one place gets its own price. Tell us how you run, and you’ll know it before you decide anything.</p>${button('/demo/?trainers=large', 'Book a demo')}</div></div></div>`;
