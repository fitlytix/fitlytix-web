import { icon } from '../icons.ts';
import { button, each, face, more, phone, questions, reel, type Face, type Step } from '../parts.ts';
import { about, OFFERED } from '../muscle.ts';
import { LIBRARY, MUSCLES } from '../muscles.ts';
import { ending, who, type Page } from '../layout.ts';
import { COMPANY, EMAIL, ORIGIN } from '../facts.ts';
import { LOOKS } from '../looks.ts';
import { pick } from '../questions.ts';
import { gym, handover, picker, swatches } from '../try.ts';

// One session, from before it starts to what the owner sees. Four phones, left to right.
const WORKOUT: Step[] = [
  { when: 'Before', whose: 'Trainer’s phone', title: 'Arjun sees who is next', text: 'Karthik, Push Day, and a reminder about an old shoulder injury.', shot: 'today' },
  { when: 'During', whose: 'Trainer’s phone', title: 'Arjun ticks each set', text: 'Last time’s weight is already filled in. One tap for each set.', shot: 'train' },
  { when: 'After', whose: 'Member’s phone', title: 'Karthik sees the gain', text: 'Bench press was 57.5 kg in October. Now it is 67.5 kg.', shot: 'lift' },
  { when: 'All day', whose: 'Your phone', title: 'You see it all', text: '12 sessions today: 4 done, 2 on now. You didn’t have to call anyone.', shot: 'owner' },
];
const said = (words: string, from: Face): string => `<p class="said">${face(from)}<span>“${words}”</span></p>`;

export const home: Page = {
  path: '/',
  weight: 1,
  title: 'Fitlytix: one app for your whole gym',
  description: 'Trainers coach with it, members see their progress in it, and it tells you when someone stops coming. Free for 3 months, no card needed.',
  scripts: ['home'],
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
        description: 'One app for a whole gym: sessions, workouts, meal plans and progress for owners, trainers and members.',
        offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: '999', url: `${ORIGIN}/pricing/` },
      },
    ],
  },
  body: `<section class="hero"><div class="wrap">
<div class="hero-words"><h1>Be the gym nobody quits.</h1>
<p class="lead">Fitlytix is one app for your whole gym. Trainers coach with it. Members see their progress in it. And when someone stops coming, it tells you.</p>
<div class="row">${button('/demo/', 'Book a demo')}${button('#workout', 'See how it works', { kind: 'soft' })}</div>
<p class="hero-free">Free for 3 months. No card needed.</p></div>
${gym()}</div></section>

<section class="part" id="workout"><div class="wrap"><div class="heading"><h2>Follow one workout.</h2>
<p class="lead">Karthik trains with Arjun this evening. This is what each person sees on their phone.</p></div>
${reel(WORKOUT, 'One workout on four phones')}
<div id="who">${who()}</div></div></section>

<section class="part leave" id="leaves"><div class="wrap"><div class="heading"><h2>Why do members quit?</h2>
<p class="lead">You have probably heard all three of these. Here is your answer to each one.</p></div>
<div class="reasons">
<div class="reason panel"><div class="reason-words">${said('I don’t see any change.', 'harish')}<h3>Show it to them.</h3><p>Every weight, measurement and lift becomes a simple chart in their app. Karthik is down 7 kg since July, and lifts 10 kg more on the bench than in October.</p>${more('/for-members/', 'What members get')}</div>
<div class="reason-phones rise">${phone('progress')}${phone('stronger')}</div></div>
<div class="reason panel wide"><div class="reason-words">${said('My trainer left.', 'ishita')}<h3>The trainer goes. The member stays.</h3><p>The records stay with your gym. Pick someone new, and the whole history moves across. Go ahead, try it.</p>${more('/for-gyms/#leaving', 'How it works in the app')}</div>
${handover()}</div>
<div class="reason panel flip"><div class="reason-words">${said('I stopped going, and nobody asked.', 'sameer')}<h3>Ask on day seven.</h3><p>After seven days without a session, their name comes up on your phone. The WhatsApp message is ready. You only press send.</p>${more('/for-gyms/', 'What else needs you')}</div>
<div class="reason-phones rise">${phone('needs')}${phone('quiet')}</div></div>
</div></div></section>

<section class="floor muscles" id="body"><div class="wrap muscle-grid">
<div class="muscle-words"><h2>Tap a muscle. See how to train it.</h2><p class="lead">This is the 3D body from the app. Turn it round, go one layer deeper, and pick a muscle. Each of the ${LIBRARY} exercises has a short YouTube video.</p></div>
<div class="stage" data-stage data-script="{{body.js}}" data-points="{{assets/body/body.bin}}" data-relief="{{assets/body/relief.webp}}">
<div class="stage-still">${each(LOOKS, ({ id }) => `<img class="in-${id}" src="/assets/body/${id}-640.avif" srcset="/assets/body/${id}-640.avif 640w, /assets/body/${id}-1040.avif 1040w" sizes="(min-width: 900px) 520px, 90vw" width="520" height="720" alt="The app’s 3D body with the chest lit up." loading="lazy">`)}</div>
<div class="stage-box" data-box></div>
<button class="stage-wake" type="button" hidden data-needs-script data-wake><span class="btn soft small">${icon('swap', 18)}<span data-wake-label>Turn it round</span></span></button>
<div class="stage-tools" data-stage-tools hidden><fieldset class="choices tiny"><legend class="sr">How deep to look</legend>${each(['Outer', 'Middle', 'Deep'], (name, i) => `<label><input type="radio" name="layer" value="${i}"${i ? '' : ' checked'}><span>${name}</span></label>`)}</fieldset><button class="btn soft small" type="button" data-turn>${icon('swap', 18)}Other side</button></div></div>
<div class="muscle-side"><fieldset class="choices" hidden data-needs-script><legend class="sr">Pick a muscle</legend>${each(OFFERED, (key, i) => `<label><input type="radio" name="muscle" value="${key}"${i ? '' : ' checked'}><span>${MUSCLES.find((m) => m.key === key)?.label}</span></label>`)}</fieldset>
<div class="muscle" aria-live="polite" data-muscle>${about(MUSCLES[0])}</div>
<p class="small">The body is made from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC Attribution 4.0 International</a>. We changed its shape, detail and colours.</p></div></div></section>

<section class="part colours" id="colours"><div class="wrap"><div class="heading"><h2>Pick your colour.</h2><p class="lead">Tap one. This whole site changes, and so does every phone on it. In the app, each person picks their own.</p></div>
${swatches()}
<p class="colours-more"><b>30 more colours</b> are waiting in the app, and you can mix your own.</p>
<div class="fan rise panel">${phone('me')}${phone('owner')}${phone('today')}</div></div></section>

<section class="part"><div class="wrap"><div class="heading"><h2>How many trainers do you have?</h2><p class="lead">That is all your price depends on. Members are never counted, so sign up as many as you like.</p></div>${picker()}<p class="after">${more('/pricing/', 'Compare the plans')}</p></div></section>

<section class="part tight"><div class="wrap two q-side"><h2>Owners ask us</h2><div>${questions(pick('My trainers aren’t', 'Can we start with', 'If we stop, do we lose'))}<p class="after">${more('/faq/', 'All questions')}</p></div></div></section>
${ending('Come and see a gym running on it.', 'We open a busy demo gym on a call and show you around. If you like it, we set up yours, and the first 3 months are free.')}`,
};
