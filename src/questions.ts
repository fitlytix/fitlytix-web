import { EMAIL, WHATSAPP_SALES } from './facts.ts';
import { esc, type Question } from './parts.ts';

const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
const p = (...lines: string[]): string => lines.map((l) => `<p>${l}</p>`).join('');

export interface Group { id: string; short: string; title: string; list: Question[] }

// One list for the whole site. Other pages borrow from it by the first words of the question.
export const GROUPS: Group[] = [
  {
    id: 'getting-started', short: 'Starting', title: 'Before you start', list: [
      { q: 'What is Fitlytix?', a: p('One app for a whole gym. Trainers plan and run their sessions with it. Members see their workouts, food and progress in it. And you see how the gym is doing, and who needs you today.') },
      { q: 'Is it right for my gym?', a: p('If people train with a trainer at your place, yes. It works for one trainer alone, for a big team, and for several locations. See what <a href="/for-gyms/">owners</a>, <a href="/for-trainers/">trainers</a> and <a href="/for-members/">members</a> get.') },
      { q: 'Which phones does it work on?', a: p('Android and iPhone. Nobody needs a computer, and there is no machine to buy.') },
      { q: 'Can I see it before I pay?', a: p('Yes. We show you a busy demo gym on a call. After that, your own gym gets everything free for 3 months, without a card.', `<a href="/demo/">Book a demo</a>, or <a href="${esc(WHATSAPP_SALES)}" target="_blank" rel="noopener">write to us on WhatsApp</a>.`) },
      { q: 'When can we start using it?', a: p('Give it two days. First we set up your trainers. Then you add your members.') },
      { q: 'Can we start with just a few people?', a: p('Yes. Take your trainers and five or ten members first. Add the others once it feels easy, and keep your old way going until then.') },
      { q: 'We use a spreadsheet. What is wrong with that?', a: p('Nothing, until a trainer needs last week’s weight in the middle of a set, or a member asks if it’s working, or somebody leaves and takes the file along. Those are the moments Fitlytix is for.') },
      { q: 'My trainers aren’t good with apps. Will they manage?', a: p('Yes. The app opens on the next person, and most of the work is ticking boxes. We show your whole team how it goes in one short session, and we’re on WhatsApp if somebody gets stuck.') },
    ],
  },
  {
    id: 'pricing', short: 'Price', title: 'What it costs', list: [
      { q: 'What decides the price?', a: p('How big your team of trainers is. Members are never counted, so 50 or 500 of them cost you the same. The plans are on the <a href="/pricing/">pricing page</a>.') },
      { q: 'Do you want my card for the free months?', a: p('No card, and no bank details. We talk about money only if you want to stay.') },
      { q: 'Does setup cost extra?', a: p('No. Setting up your gym and training your team are included.') },
      { q: 'Who counts as a trainer?', a: p('Everyone who signs in to look after members. That is your trainers, and also your gym’s admins. Members never count.') },
      { q: 'Do members pay for the app?', a: p('No, it comes with your gym’s plan. What members pay you for training is between you and them.') },
      { q: 'Are we locked in?', a: p('No. Pay by the month or by the year, whichever you like. You can stop whenever the time you paid for is over.') },
      { q: 'What if we hire more trainers?', a: p('Go to a bigger plan on any day. You only pay the difference for the days that are left, and everything in the app stays as it is.') },
      { q: 'Is GST included?', a: p('No. It comes on top of the prices you see here.') },
      { q: 'How do we pay?', a: p('Nothing for the first 3 months. Before they end, we settle with you whether you pay by the month or by the year. Each payment comes with a GST invoice.') },
      { q: 'Do the first gyms get a better price?', a: p('Ask us. If you’re among the first, we can talk about a launch rate when you <a href="/demo/">book a demo</a>.') },
    ],
  },
  {
    id: 'owners', short: 'Owners', title: 'For owners', list: [
      { q: 'What do I get to see?', a: p('Every trainer, every member and all of today’s sessions. How many sessions happened, by trainer and by month. And at the top, whatever needs you: someone who stopped coming, a session nobody marked, a trainer who left.') },
      { q: 'A trainer is leaving. What now?', a: p('End their access in the app, and it stops at once. Their members wait on your list until you pick someone new for each of them. The whole history moves with them.') },
      { q: 'Can I move just one member to another trainer?', a: p('Yes: one, a few or all of them. Old sessions, notes and measurements always move. Booked sessions and the meal plan move if you want them to.') },
      { q: 'We run several locations. Can one app do it?', a: p('Yes, on the Multi site plan. You sign in once and switch between locations inside the app. We set up each of them with you.') },
      { q: 'I train people too. Do I need a second account?', a: p('No. The same sign-in gives you both sides, and you switch between them.') },
      { q: 'What should I do before I add a member?', a: p('Ask for their permission first, because you’re about to store personal and health details. Check their age as well. Members have to be 15 or older, and for anyone under 18 a parent or guardian has to agree in a way that can be verified. Your gym collects that consent and keeps it. The <a href="/terms/">terms</a> have the details.') },
      { q: 'Does the app give medical advice?', a: p('No. It plans training and keeps the record of it. Your trainers write the plans, and numbers like BMI are only estimates. Anyone with an illness, an injury or a pregnancy should ask a doctor before they start something new.') },
    ],
  },
  {
    id: 'trainers', short: 'Trainers', title: 'For trainers', list: [
      { q: 'What do I see when I open the app?', a: p('Who is next, what you planned for them, and what to be careful with. Under that, the rest of your day and the sessions you still have to mark.') },
      { q: 'Do I write a fresh workout each time?', a: p('No. Build one, and use it again and again. If somebody needs it a little different, copy it and change that part. Book people weekly, and your workouts can even take turns.') },
      { q: 'Can I plan their food as well?', a: p('Yes. Set targets for calories, protein, carbs and fat, then fill the day with food like idli, dosa and dal. Members tick each meal once they have eaten it.') },
      { q: 'How do I show a member their progress?', a: p('Write down their weight, body fat and measurements now and then, and the app turns them into charts. The lifts come straight from the sessions. The member has the same charts on their own phone.') },
      { q: 'I coach at two gyms. Does that work?', a: p('Yes. One sign-in opens both, and you switch inside the app. In each gym you see only the members of that gym.') },
      { q: 'Can I WhatsApp my members from it?', a: p('Yes. One tap opens your chat with them, in WhatsApp on your own phone.') },
    ],
  },
  {
    id: 'clients', short: 'Members', title: 'For members', list: [
      { q: 'How do I join?', a: p('Your gym puts you on its list, and an email arrives. Press the button in it, choose a password, and sign in to the app. You can’t sign up by yourself, because every account belongs to a gym.') },
      { q: 'What will I find in the app?', a: p('Your next session and what you’ll do in it, today’s food, the weights you’ve lifted, and how your body has changed.') },
      { q: 'Who sees my health details?', a: p('You, the trainers who look after you, and your gym’s owner and admins. Nobody at any other gym. The database itself checks this each time. The <a href="/privacy/">privacy policy</a> says more.') },
      { q: 'Does it remind me?', a: p('If you let it: before a session, when one changes, and at meal times. Had enough of them? Your phone’s settings have a switch.') },
      { q: 'Can I put a lock on it?', a: p('Yes, with Face ID or your fingerprint. The check happens on your phone, and we never receive your face or your fingerprint.') },
    ],
  },
  {
    id: 'data', short: 'Your records', title: 'Records and privacy', list: [
      { q: 'Who owns the records?', a: p('Your gym. The trainer who wrote them doesn’t, and neither do we. We only keep them safe for you.') },
      { q: 'Do you make money from our data?', a: p('No. You pay us for the app, and that is all. Personal data is never sold, never used for ads, and never used to train AI.') },
      { q: 'Can another gym see our members?', a: p('No. Whenever somebody opens a record, the database first checks which gym they belong to and what they may see.') },
      { q: 'How do you keep it safe?', a: p('Data is encrypted while it travels and while it’s stored. Every request is checked, record by record. Passwords are kept only as hashes. And only staff who need the live systems can get into them.') },
      { q: 'If we stop, do we lose our records?', a: p('No, they are still yours. First we settle how you get them. Then we delete what we have, normally in 90 days or less, except for anything the law makes us keep.') },
      { q: 'Can I have a copy of what you know about me?', a: p(`Yes. Write to ${mail}, and we put together a summary of the personal data we have on you. Some of it may be in your gym’s records, and then we answer together with your gym. Do it before you delete your account. Afterwards there is nothing left to send.`) },
      { q: 'Where is the data kept?', a: p('At Supabase, the company that runs our database. Some companies we work with are outside India, and data only goes to them in the ways Indian law allows. The <a href="/privacy/">privacy policy</a> names each one.') },
    ],
  },
  {
    id: 'account', short: 'Signing in', title: 'Signing in', list: [
      { q: 'My invite never came', a: p('Look in spam and promotions. If it isn’t there, ask your gym to check your email address and invite you again.') },
      { q: 'My link doesn’t work', a: p('Each link works once, and only for a while. Get a new one from <a href="/forgot-password/">Forgot password</a>, with the email your invite came to.') },
      { q: 'I can’t remember my password', a: p('Nobody can look it up, not even us. But you can choose a new one: enter your email at <a href="/forgot-password/">Forgot password</a>, and use the link we send within the hour.') },
      { q: 'I want to delete my account', a: p('There’s a button for it in your profile in the app. Or use <a href="/delete-account/">this page</a>, where you don’t even have to sign in. We send an email first, and delete only when you say yes in it.') },
      { q: 'I’m leaving the gym I coach at', a: p('Open your profile in the app, choose to leave a gym or to delete your account, and pick the gym. From that moment you can’t open it, and its admins get a message. The sessions you ran stay in the gym’s records. Nothing changes at your other gyms. If you have no other, your login closes as well.') },
    ],
  },
  {
    id: 'help', short: 'Help', title: 'Talk to us', list: [
      { q: 'How do I reach a person?', a: p(`On <a href="${esc(WHATSAPP_SALES)}" target="_blank" rel="noopener">WhatsApp</a>, or by email at ${mail}. We answer within two working days.`) },
      { q: 'Will you teach my team?', a: p('Yes, and it’s included. Your trainers get one short session with us, and we set up the gym for you.') },
      { q: 'Something is broken. What do you need from me?', a: p('Three things: what you pressed, what should have happened, and what you got instead. Tell us your gym and the email you sign in with too, and we find you faster. Some things have a quick fix on the <a href="/support/">support page</a>.') },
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
