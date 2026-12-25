import { button, each, more, phone, questions } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';
import { TELL_MY_GYM } from '../facts.ts';
import { pick } from '../questions.ts';

const JOIN: [string, string][] = [
  ['Your gym invites you', 'You get an email from Fitlytix. If it isn’t there, look in spam.'],
  ['Set your password', 'Press the button in the email, then Continue. It takes a minute.'],
  ['Open the app and sign in', 'Same email, new password. Your trainer’s plan is waiting.'],
];

export const members: Page = {
  path: '/for-members/',
  weight: 0.8,
  title: 'For members: your workout, your food, your progress | Fitlytix',
  description: 'Your trainer’s plan on your phone: today’s workout, meals to tick off and the lifts that are going up. Free with your gym’s plan.',
  hero: 'me',
  body: `${floor(`<div class="two with-phone"><div><h1>See yourself getting stronger.</h1>
<p class="lead">Your trainer makes the plan. You turn up, tick your food and watch the numbers move. If your gym has Fitlytix, it costs you nothing.</p>
<div class="row">${button('#join', 'I have an invite')}${button(TELL_MY_GYM, 'Tell my gym', { kind: 'soft', icon: 'whatsapp' })}</div></div>
${phone('me', 'A member’s home screen: Push Day with Arjun at 5:30 PM, 3 of 4 sessions done this week, today’s food with 3 of 4 meals eaten.', { eager: true })}</div>`, 'sink')}

<section class="part"><div class="wrap two with-phone"><div class="stack"><h2>“Is it working?”</h2><p class="lead">After every session you can see which lifts went up over your last five, and by how much. No spreadsheet, no asking.</p><p class="soft">Weight, body fat and measurements are there too, from your first day, and so is your streak.</p></div>${phone('stronger2', 'Getting stronger: Leg Press up 5 kg, Barbell Row, Barbell Squat, Bench Press and Deadlift up 2.5 kg.')}</div></section>

<section class="part tight"><div class="wrap two phone-first"><div>${phone('food', 'Today’s food: 1487 of 1850 calories. Idli, sambar and egg for breakfast and chicken curry for lunch are ticked.')}</div><div class="stack"><h2>Food you’d eat anyway.</h2><p class="lead">Idli, sambar, chicken curry, curd. Your plan is made of real meals. Tick them as you go, and the protein adds itself up.</p></div></div></section>

<section class="floor band fixed-gold body3d"><div class="wrap two halves"><div class="stack"><h2>Know what you’re training.</h2><p class="lead">Turn the body around and touch a muscle. It tells you what it does and which exercises train it.</p>
<p>Not sure how an exercise goes? Each of the 173 has a short video that plays through YouTube.</p><p class="small">The body is made from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. We changed its shape, detail and colours.</p></div>${phone('body', 'The chest lit up on the 3D body, with what it does and the exercises that train it most.')}</div></section>

<section class="part" id="join"><div class="wrap"><div class="heading"><h2>Got an invite?</h2></div><ol class="three numbered">${each(JOIN, ([t, x]) => `<li><h3>${t}</h3><p class="soft">${x}</p></li>`)}</ol>
<p class="after">${more('/sign-in/', 'The link isn’t working')}</p></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Members ask</h2><div>${questions(pick('Who can see my health', 'Do members pay', 'Will I get reminders', 'Can I lock', 'How do I delete'))}<p class="after">${more('/faq/#clients', 'More questions from members')}</p></div></div></section>
${ending('Your gym doesn’t have it yet?', 'Accounts come from gyms, so whoever runs yours has to start. The first 3 months are free for them.', button(TELL_MY_GYM, 'Tell my gym', { icon: 'whatsapp' }) + button('/', 'See what it does', { kind: 'soft' }))}`,
};
