import { EMAIL, WHATSAPP_SALES } from './facts.ts';
import { esc, type Question } from './parts.ts';

const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
const p = (...lines: string[]): string => lines.map((l) => `<p>${l}</p>`).join('');

export interface Group { id: string; short: string; title: string; list: Question[] }

// One list for the whole site. Other pages borrow from it by the first words of the question.
export const GROUPS: Group[] = [
  {
    id: 'getting-started', short: 'Starting', title: 'Before you sign up', list: [
      { q: 'What is Fitlytix?', a: p('The app a gym runs on. Trainers book sessions, run workouts, plan meals and mark who came, all from their phone. Members see their own plan and progress. Owners see the whole gym. The records stay with the gym, not in someone’s notebook or chats.') },
      { q: 'Who is it for?', a: p('Gyms and studios with personal trainers, from one trainer working alone to a gym with several branches. <a href="/for-gyms/">Owners</a>, <a href="/for-trainers/">trainers</a> and <a href="/for-members/">members</a> each get their own view.') },
      { q: 'Does it work on any phone?', a: p('It runs on Android and iPhone. Nobody needs a computer, and there is no equipment to buy.') },
      { q: 'Can we try it before deciding?', a: p('Yes. Every gym gets 3 months free with every feature, and we don’t ask for a card. We can also show you around a demo gym first, so you see every screen working.', `<a href="/demo/">Book a demo</a> or <a href="${esc(WHATSAPP_SALES)}" target="_blank" rel="noopener">message us on WhatsApp</a> to start.`) },
      { q: 'How long does setup take?', a: p('Most gyms are running in two days. We set your trainers up on the first day, and you add your members on the second.') },
      { q: 'Do we have to move everyone at once?', a: p('No. Most gyms start with their trainers and a handful of members, then add the rest over a few weeks. Nothing stops working while you move.') },
      { q: 'We already keep everything in a spreadsheet. Why change?', a: p('A spreadsheet can’t tell a trainer what a client lifted last time, show a member their own progress, or stop a trainer leaving with the only copy. Fitlytix does all three from the same record.') },
      { q: 'My trainers aren’t technical. Will they use it?', a: p('If they can use WhatsApp, they can use this. Open the app, see who is next, tap through the workout. We train your team in one short session.') },
    ],
  },
  {
    id: 'pricing', short: 'Price', title: 'What it costs', list: [
      { q: 'How is Fitlytix priced?', a: p('For the gym, not for each member. The plan depends on how many trainer accounts you need, and members are unlimited on every plan. Sign up fifty people this month and your bill stays the same. See <a href="/pricing/">pricing</a>.') },
      { q: 'Do we need a card to start the free trial?', a: p('No card and no payment details. We only talk about payment if you decide to stay.') },
      { q: 'Is there a setup fee?', a: p('No. We set up your gym and train your team without charging for it.') },
      { q: 'What counts as a trainer account?', a: p('Anyone who signs in to look after members, so trainers and gym admins. Members are never counted.') },
      { q: 'Do members pay for the app?', a: p('No. It’s included in every plan. What members pay for training is between them and your gym.') },
      { q: 'Do we have to sign a long contract?', a: p('No. Pay monthly and stop at the end of any billing period. You can also pay yearly.') },
      { q: 'What if we grow past our plan?', a: p('Move up whenever you need to. You pay the difference for the rest of the period, and nothing about your records changes.') },
      { q: 'Do prices include GST?', a: p('No. GST is added to the prices shown.') },
      { q: 'How do we pay?', a: p('Nothing for the first 3 months. Before they end we agree monthly or yearly billing with you, and you get a GST invoice for every period.') },
      { q: 'Is there a launch offer?', a: p('If you’re one of our first gyms, ask about the launch rate when you <a href="/demo/">book a demo</a>.') },
    ],
  },
  {
    id: 'owners', short: 'Owners', title: 'Running the gym', list: [
      { q: 'What can I see as the owner?', a: p('Every trainer and member at your gym, the whole day’s schedule, attendance by trainer, members who have gone quiet, and anything waiting for you: a trainer who left, sessions nobody marked, meal plans about to end.') },
      { q: 'What happens when a trainer leaves?', a: p('End their access in the app and it stops straight away. Their members stay with your gym, and you hand them to another trainer with their whole history.') },
      { q: 'Can I move a member to another trainer?', a: p('Yes, one or all of them at once. Past sessions, notes and measurements always go along. You choose whether upcoming sessions and the meal plan do too.') },
      { q: 'We have more than one branch. Does that work?', a: p('Yes. The Multi site plan covers several locations under the same name. You switch between them inside the app with one sign-in, and we set up each one with you.') },
      { q: 'I’m the owner and I also train people. Do I need two accounts?', a: p('No. One sign-in, and you switch between the owner’s view and the trainer’s view.') },
      { q: 'What do I need to do before adding members?', a: p('Get each person’s consent before you enter their personal or health details, and check their age. Fitlytix is for people aged 15 and over, and anyone under 18 needs consent from a parent or guardian that can be verified, which your gym collects and keeps. The <a href="/terms/">terms</a> set this out in full.') },
      { q: 'Can Fitlytix give my members medical advice?', a: p('No. It’s for planning and keeping records. Plans come from your trainers, and numbers like BMI are estimates. Anyone with a health condition, an injury or a pregnancy should see a doctor before starting something new.') },
    ],
  },
  {
    id: 'trainers', short: 'Trainers', title: 'Your day on the floor', list: [
      { q: 'What does a trainer see when they open the app?', a: p('Who is next, what they’re doing and anything to be careful with. Below that, the rest of the day and any sessions still to mark.') },
      { q: 'Do I have to write a new workout for every client?', a: p('No. Build a workout once and use it for as many clients as you like, or make a copy and change it. When you book someone every week, a set of workouts can follow one after another.') },
      { q: 'Can I make meal plans too?', a: p('Yes, with targets for calories, protein, carbs and fat, from a food library that knows idli, dosa and dal. Clients tick each meal as they eat it.') },
      { q: 'How do I track a client’s progress?', a: p('Log weight, body fat and measurements, and the app charts them. What they lift in each session is charted too. Clients see the same charts without having to ask.') },
      { q: 'Can I work at more than one gym?', a: p('Yes. One sign-in covers every gym you work at, and you switch between them in the app. You only see the clients of the gym you’re in.') },
      { q: 'Can I message a client on WhatsApp from the app?', a: p('Yes. It opens WhatsApp on your own phone with their number ready.') },
    ],
  },
  {
    id: 'clients', short: 'Members', title: 'If your gym uses Fitlytix', list: [
      { q: 'How do I get an account?', a: p('Your gym adds you, and you get an email with a link to set your password. Then open the app and sign in. There is no way to sign up without a gym.') },
      { q: 'What can I see in the app?', a: p('Your next session and its workout, your meals for the day, what you lifted, and your weight and measurements over time.') },
      { q: 'Who can see my health details?', a: p('You, the trainers looking after you, and the owners and admins of your gym. No other gym can. The database enforces this, not only the app. See the <a href="/privacy/">privacy policy</a>.') },
      { q: 'Will I get reminders?', a: p('If you allow notifications: before a session, when one changes, and for your meals. You can turn them off in your phone’s settings.') },
      { q: 'Can I lock the app?', a: p('Yes, with Face ID or your fingerprint. Your phone does the checking. Fitlytix never receives your face or fingerprint.') },
    ],
  },
  {
    id: 'data', short: 'Your data', title: 'Your records', list: [
      { q: 'Who owns the data?', a: p('Your gym. Member records belong to the gym, not to a trainer and not to us. We store and protect them for you.') },
      { q: 'Do you sell data or use it for ads?', a: p('No. We don’t sell personal data, advertise with it, or train AI models on it.') },
      { q: 'Can other gyms see our members?', a: p('No. The database checks the gym and the role of whoever is asking, every time.') },
      { q: 'How is the data protected?', a: p('Connections and storage are encrypted, every request is checked row by row, passwords are stored only as hashes, and only the staff who need the live systems can reach them.') },
      { q: 'What happens to our data if we leave?', a: p('It stays yours. We agree a handover of your records with you first. After that the data is normally deleted within 90 days, unless the law requires us to keep something.') },
      { q: 'Can I get a copy of my own data?', a: p(`Yes. Email ${mail} and we’ll send you a summary of the personal data we hold about you. Where it’s part of your gym’s records, we work with your gym to answer. Ask before you delete your account, because we can’t get it back afterwards.`) },
      { q: 'Where is the data stored?', a: p('With our database provider, Supabase. Some of our service providers process data outside India, and we only transfer data abroad as Indian law permits. The full list is in the <a href="/privacy/">privacy policy</a>.') },
    ],
  },
  {
    id: 'account', short: 'Signing in', title: 'Fix it yourself', list: [
      { q: 'I never got my invitation email', a: p('Look in spam or promotions first. If it isn’t there, ask your trainer or gym to check the address they typed and send it again.') },
      { q: 'My link says it has expired', a: p('Links work once and stop after a while, for safety. Get a new one from <a href="/forgot-password/">Forgot password</a>, using the email your gym invited.') },
      { q: 'I forgot my password', a: p('Go to <a href="/forgot-password/">Forgot password</a> and enter your email. We send a link that works for one hour.') },
      { q: 'How do I delete my account?', a: p('In the app, open your profile and choose Delete account. Or use <a href="/delete-account/">this page</a>, which needs no sign-in. Either way, nothing is deleted until you confirm from an email.') },
      { q: 'I’m a trainer and I’m leaving my gym', a: p('Open your profile in the app, choose to leave the gym or delete your account, and pick the gym. Your access there ends straight away and its admins are told. The gym keeps its record of the sessions you ran. Other gyms you work at stay as they are. If it was your only one, your login is closed too.') },
    ],
  },
  {
    id: 'help', short: 'Help', title: 'Talk to a person', list: [
      { q: 'How do we reach you?', a: p(`<a href="${esc(WHATSAPP_SALES)}" target="_blank" rel="noopener">WhatsApp</a> or ${mail}. We reply within two working days.`) },
      { q: 'Will you train my team?', a: p('Yes. We set up your gym and run a short session for your trainers, at no extra cost.') },
      { q: 'Something isn’t working. What should I send you?', a: p('What you were doing, what you expected and what happened instead. Add your gym’s name and the email on your account so we can find you. The <a href="/support/">support page</a> has quick fixes.') },
    ],
  },
];

/** Questions by their opening words. The build stops if one has been reworded or removed. */
export const pick = (...starts: string[]): Question[] =>
  starts.map((s) => {
    const found = GROUPS.flatMap((g) => g.list).find((x) => x.q.startsWith(s));
    if (!found) throw new Error(`No question starts with "${s}"`);
    return found;
  });
