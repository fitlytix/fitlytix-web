import { icon } from '../icons.ts';
import { button, each, more, peek, phone, questions, ticks } from '../parts.ts';
import { about, OFFERED } from '../muscle.ts';
import { LIBRARY, MUSCLES } from '../muscles.ts';
import { ending, type Page } from '../layout.ts';
import { COMPANY, EMAIL, ORIGIN } from '../facts.ts';
import { LOOKS } from '../looks.ts';
import { pick } from '../questions.ts';
import { count, month } from '../towers.ts';
import { handover, picker, train } from '../try.ts';

const EVENING: { at: string; who: string; title: string; text: string; shot: string; alt: string; from?: number }[] = [
  { at: '5:30', who: 'Arjun, trainer', title: 'Karthik is up first', text: 'What’s planned, how long is left and the old shoulder injury, all before Arjun says hello.', shot: 'today', alt: 'Arjun’s home screen: Karthik Nair on the floor now, Push Day, take care of an old right shoulder impingement, with a Start training button.' },
  { at: '5:38', who: 'Arjun, trainer', title: 'Two sets down', text: 'Last Monday’s weight is already filled in. One tap a set, and the rest timer starts itself.', shot: 'train', alt: 'Session mode on Bench Press: last time 4 by 6 at 67.5 kg, two of four sets ticked, rest timer running.' },
  { at: '6:20', who: 'Kavitha, owner', title: 'The whole floor', text: 'Twelve sessions today, four done, two on now. Nobody had to be rung up.', shot: 'gym', alt: 'The owner’s home screen: 12 sessions today, 4 done, 2 on the floor now, 5 trainers.' },
  { at: '8:15', who: 'Karthik, member', title: 'Dinner left to tick', text: 'Idli and sambar for breakfast, chicken curry for lunch. A plan made of food people actually eat.', shot: 'food', alt: 'Karthik’s food for today: 1487 of 1850 calories, breakfast, lunch and snack ticked, dinner still to eat.' },
  { at: '8:20', who: 'Karthik, member', title: 'Getting stronger', text: 'Leg press up 5 kg in five sessions. That’s a reason to come back on Monday.', shot: 'stronger2', alt: 'Getting stronger: Leg Press up 5 kg, Barbell Row, Squat, Bench Press and Deadlift up 2.5 kg over the last five sessions.', from: 28 },
  { at: '9:45', who: 'Kavitha, owner', title: 'Two have gone quiet', text: 'Rahul last trained 16 days ago. One tap opens WhatsApp, with the message already written.', shot: 'needs', alt: 'Needs you: a trainer has left with 5 members, 4 sessions to mark, 2 members gone quiet with WhatsApp and call buttons.', from: 32 },
];

const WHO: [string, string, string][] = [
  ['/for-gyms/', 'Owners keep it.', 'See the whole gym, and keep every record when a trainer goes.'],
  ['/for-trainers/', 'Trainers fill it in.', 'Know who’s next, what they lifted and what to be careful with.'],
  ['/for-members/', 'Members watch it grow.', 'Today’s workout, food worth eating, and proof that it’s working.'],
];

export const home: Page = {
  path: '/',
  weight: 1,
  title: 'Fitlytix: the app your gym runs on',
  description: 'Sessions, workouts, meal plans and every member’s record in one app for gym owners, trainers and members. 3 months free, no card needed.',
  scripts: ['home'],
  hero: 'gym',
  // Invite emails can land here with the sign-in link in the address. Pass it on before anything else happens.
  // Keep this for as long as the app's invites send people to https://fitlytix.in rather than /welcome/.
  first: "(function(){var h=location.hash||'';if(h.indexOf('access_token=')!==-1||h.indexOf('error')!==-1)location.replace('/welcome/'+location.search+h)})()",
  data: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'Fitlytix', legalName: COMPANY.name, url: `${ORIGIN}/`, logo: `${ORIGIN}/assets/logo.png`, email: EMAIL, areaServed: 'IN',
        address: { '@type': 'PostalAddress', streetAddress: COMPANY.street, addressLocality: COMPANY.city, addressRegion: COMPANY.state, postalCode: COMPANY.postcode, addressCountry: 'IN' },
      },
      { '@type': 'WebSite', url: `${ORIGIN}/`, name: 'Fitlytix', publisher: { '@id': `${ORIGIN}/#org` } },
      {
        '@type': 'SoftwareApplication', name: 'Fitlytix', applicationCategory: 'BusinessApplication', operatingSystem: 'Android, iOS', publisher: { '@id': `${ORIGIN}/#org` },
        description: 'The app a gym runs on: sessions, workouts, meal plans and member records for owners, trainers and members.',
        offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: '999', url: `${ORIGIN}/pricing/` },
      },
    ],
  },
  body: `<section class="floor open hero"><div class="wrap hero-grid">
<div class="hero-words"><h1>Every rep <br>on the record.</h1>
<p class="lead">Fitlytix is the app your gym runs on. Owners keep control, trainers run every session from their phone, and members see themselves getting stronger.</p>
<div class="row">${button('/demo/', 'Book a demo')}${button('#leaves', 'See it work', { kind: 'soft' })}</div>
${ticks(['3 months free', 'No card', 'Running in two days']).replace('"ticks"', '"ticks across"')}</div>
<div class="hero-phones">${phone('train', 'A trainer’s phone in the middle of a session: Bench Press, two of four sets ticked, rest timer running.')}${phone('gym', 'The owner’s phone: 12 sessions today, 4 done, 2 on the floor now.', { eager: true })}</div></div>
${month()}</section>
<div class="wrap month-key"><p><b>One bar, one session.</b> A month at our demo gym: ${count('d')} done, ${count('m')} missed, ${count('b')} still to come. <span class="touch-hint">Touch any of them.</span></p></div>

<section class="part" id="leaves"><div class="wrap"><div class="heading"><h2>A trainer leaves. Your members stay.</h2>
<p class="lead">Usually the notebook goes with the trainer, and the members follow. Here the record belongs to the gym. Hand everyone over, and nobody starts again.</p></div>
${handover()}
<p class="after">${more('/for-gyms/#leaving', 'What happens when a trainer leaves')}</p></div></section>

<section class="floor band evening" aria-labelledby="evening"><div class="wrap evening-top"><h2 id="evening">One evening at the gym</h2><div class="reel-buttons" hidden data-needs-script><button class="round" type="button" data-reel="-1" disabled><span class="sr">Earlier</span>${icon('back')}</button><button class="round" type="button" data-reel="1"><span class="sr">Later</span>${icon('next')}</button></div></div>
<ol class="reel" tabindex="0" role="list" aria-label="One evening at the gym, from 5:30 to 9:45 PM">${each(EVENING, (e) => `<li><p class="at"><b>${e.at}</b> PM</p><h3>${e.title}</h3><p class="soft">${e.text}</p>${peek(e.shot, e.alt, e.from)}<p class="small">${e.who}</p></li>`)}</ol></section>

<section class="part"><div class="wrap two halves"><div class="stack"><h2>Log a set. That’s the job.</h2>
<p class="lead">No forms after the session and no register to copy out. Try the real thing: change the weight, tick the sets, press Finish.</p>
<p class="soft">Finishing saves what was lifted, marks the session done and puts it on the member’s record, all at once.</p>${more('/for-trainers/', 'More for trainers')}</div>
${train()}</div></section>

<section class="who-list" id="who" aria-label="Who it’s for"><div class="wrap">${each(WHO, ([href, title, text]) => `<a href="${href}"><span class="big">${title}</span><span class="soft">${text}</span>${icon('next', 28)}</a>`)}</div></section>

<section class="part"><div class="wrap two phone-first looks"><div class="look-phone">${phone('gym', 'The owner’s home screen in the look you picked.').replace('<img ', '<img data-look-shot ')}</div>
<div class="stack"><h2>Thirty-five looks. Try one on this page.</h2><p class="lead">Everyone picks their own, on their own phone. Or makes one from any colour.</p>
<fieldset class="swatches"><legend class="sr">Pick a look for this page</legend>${each(LOOKS, (l) => `<label style="--b:${l.f.bg};--t:${l.f.to};--h:${l.p.bright};--s:${l.p.surface};--g:${l.p.bg}"><input type="radio" name="look" value="${l.id}"${l.id === 'gold' ? ' checked' : ''}><span class="swatch" aria-hidden="true"><i></i></span><b>${l.name}</b><small>${l.kind}</small></label>`)}<p class="swatch-more"><b>+${35 - LOOKS.length}</b> in the app</p></fieldset></div></div></section>

<section class="floor band fixed-gold muscles" id="body"><div class="wrap muscle-grid">
<div class="muscle-words"><h2>Touch a muscle. See what trains it.</h2><p class="lead">The body from the app, right here. Turn it, touch it, take it apart layer by layer. All ${LIBRARY} exercises in the library are sorted by what they train, and each has a short video that plays through YouTube.</p></div>
<div class="stage" data-stage data-script="{{body.js}}" data-points="{{assets/body/body.bin}}" data-relief="{{assets/body/relief.webp}}">
<picture><source type="image/avif" srcset="{{assets/screens/figure-480.avif}} 640w, {{assets/screens/figure.avif}} 1040w" sizes="(min-width: 900px) 520px, 90vw"><img src="{{assets/screens/figure.webp}}" width="520" height="720" alt="The app’s 3D body with the chest lit up." loading="lazy" decoding="async"></picture>
<div class="stage-box" data-box></div>
<button class="stage-wake" type="button" hidden data-needs-script data-wake><span class="btn soft small">${icon('swap', 18)}<span data-wake-label>Touch to turn</span></span></button>
<div class="stage-tools" data-stage-tools hidden><fieldset class="choices tiny"><legend class="sr">How deep to look</legend>${each(['Outer', 'Middle', 'Deep'], (name, i) => `<label><input type="radio" name="layer" value="${i}"${i ? '' : ' checked'}><span>${name}</span></label>`)}</fieldset><button class="btn soft small" type="button" data-turn>${icon('swap', 18)}Turn round</button></div></div>
<div class="muscle-side"><fieldset class="choices" hidden data-needs-script><legend class="sr">Pick a muscle</legend>${each(OFFERED, (key, i) => `<label><input type="radio" name="muscle" value="${key}"${i ? '' : ' checked'}><span>${MUSCLES.find((m) => m.key === key)?.label}</span></label>`)}</fieldset>
<div class="muscle" aria-live="polite" data-muscle>${about(MUSCLES[0])}</div>
<p class="small">The body is made from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. We changed its shape, detail and colours.</p></div></div></section>

<section class="part"><div class="wrap"><div class="heading"><h2>You pay for the gym, not for each member.</h2><p class="lead">Fifty people can join this month and your bill won’t move.</p></div>${picker()}<p class="after">${more('/pricing/', 'Compare the plans')}</p></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>What owners ask us first</h2><div>${questions(pick('My trainers aren’t', 'Do we have to move', 'Who owns the data', 'What happens to our data'))}<p class="after">${more('/faq/', 'All questions')}</p></div></div></section>
${ending('Put your gym on the record.', 'We’ll show you around a working demo gym on a call, then set up yours. The first 3 months are free.')}`,
};
