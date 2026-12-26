import { button, each, more, phone, questions, scene } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import { TELL_MY_GYM } from '../facts.ts';
import { pick } from '../questions.ts';

const JOIN: [string, string][] = [
  ['Open the email', 'It comes from Fitlytix. If you can’t find it, look in spam.'],
  ['Choose a password', 'Press the button in the email and pick one.'],
  ['Sign in on your phone', 'Open the app. Use the same email and your new password.'],
];

export const members: Page = {
  path: '/for-members/',
  weight: 0.8,
  title: 'For members: watch yourself get stronger | Fitlytix',
  description: 'Your workout, your food and your progress in one app. Your trainer plans it and you see it working. It costs you nothing if your gym is on Fitlytix.',
  body: `${opening(`<h1>Watch yourself get stronger.</h1>
<p class="lead">Your workout, your food and your progress in one app. Your trainer plans it, and you see it working. Is your gym on Fitlytix? Then it costs you nothing.</p>
<div class="row">${button('#join', 'I have an invite')}${button(TELL_MY_GYM, 'Tell my gym', { kind: 'soft', icon: 'whatsapp' })}</div>`, `<div class="pair">${phone('me', { eager: true })}${phone('lift')}</div>`)}

<section class="part"><div class="wrap two halves flip"><div class="stack"><h2>Is it working? You can see it.</h2><p class="lead">After each session the app shows which lifts went up, and by how much. Karthik’s bench press went from 57.5 kg in October to 67.5 kg in December.</p><p>Your weight, body fat and measurements are there too, right from your first day.</p></div>
<div class="pair">${phone('stronger')}${phone('progress')}</div></div></section>

<section class="part"><div class="wrap two needs"><div class="stack"><h2>Food from your own kitchen.</h2><p class="lead">Idli and sambar. Rice and chicken curry. Dal and chapati. Your trainer builds the plan from food like this.</p><p>Tick what you ate. The app adds up the calories and the protein, so you don’t have to.</p></div>
<div class="needs-phone panel rise">${phone('food')}</div></div></section>

<section class="part"><div class="wrap two halves flip"><div class="stack"><h2>Know what you are training.</h2><p class="lead">Tap a muscle on the 3D body. You see what it does, and which exercises build it.</p>
<p>Never done one before? All 173 exercises come with a short YouTube video.</p><p class="small">The body is made from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. We changed its shape, detail and colours.</p></div>
<div class="pair">${phone('body')}${phone('exercises')}</div></div></section>

<section class="part" id="join"><div class="wrap"><div class="join panel"><div><h2>Got an invite?</h2><ol class="numbered">${each(JOIN, ([t, x]) => `<li><div><h3>${t}</h3><p class="soft">${x}</p></div></li>`)}</ol>
<p class="after">${more('/sign-in/', 'My link isn’t working')}</p></div>${scene('hello')}</div></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Members ask us</h2><div>${questions(pick('Who sees my health', 'Do members pay', 'Does it remind', 'Can I put a lock', 'I want to delete'))}<p class="after">${more('/faq/#clients', 'More questions from members')}</p></div></div></section>
${ending('Not at your gym yet?', 'Only a gym can add you. Send this to whoever runs yours. Their first 3 months are free.', { buttons: button(TELL_MY_GYM, 'Tell my gym', { icon: 'whatsapp' }) + button('/', 'See what it does', { kind: 'soft' }), picture: 'ready' })}`,
};
