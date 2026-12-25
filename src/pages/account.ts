// The pages people reach from an email. Each has one job. Their scripts are in src/client under the same names.
import { icon } from '../icons.ts';
import { button, each, field, noScript, problem, stores, submit } from '../parts.ts';
import { floor, job, type Page } from '../layout.ts';
import { EMAIL } from '../facts.ts';
import { month } from '../towers.ts';

const mark = (name: 'check' | 'mail' | 'clock' | 'close' | 'warning', cls = ''): string => `<span class="big-tick${cls && ` ${cls}`}">${icon(name, 34)}</span>`;
const steps = (list: string[]): string => `<ol class="job-steps">${each(list, (s) => `<li><span>${s}</span></li>`)}</ol>`;
const needsScript = noScript(`This page needs JavaScript. Turn it on, or write to ${EMAIL}.`);

export const signIn: Page = {
  path: '/sign-in/',
  weight: 0.5,
  title: 'Sign in to Fitlytix',
  description: 'Sign-in happens in the Fitlytix app, with the email your gym invited. Forgotten your password, or is your invite not working? Start here.',
  body: `${floor(`<h1>You sign in from the app.</h1><p class="lead">Open Fitlytix on your phone and use the email your gym invited. There’s nothing to sign in to on this website.</p>${stores()}`)}
<section class="part tight"><div class="wrap narrow"><h2 class="heading">Can’t get in?</h2><div class="lines">
<div class="help-line"><div><h3>I have an invite</h3><p>Press the button in the email, choose a password, and use both to sign in to the app.</p></div></div>
<div class="help-line"><div><h3>I forgot my password, or my link has expired</h3><p>We’ll email you a new link. It works for one hour.</p></div>${button('/forgot-password/', 'Send me a link')}</div>
<div class="help-line"><div><h3>My invite never came</h3><p>Look in spam, then ask your gym to check the address they typed.</p></div>${button('/support/#invite', 'More help', { kind: 'soft' })}</div>
<div class="help-line"><div><h3>I don’t have an account</h3><p>Accounts come from gyms. If you run one, we’ll show you around.</p></div>${button('/demo/', 'Book a demo', { kind: 'soft' })}</div></div></div></section>`,
};

export const welcome: Page = {
  path: '/welcome/', kind: 'account', title: 'Set your password | Fitlytix', description: 'Set your Fitlytix password.', scripts: ['welcome'],
  body: job(`${needsScript}
<div data-state="loading" class="waiting" role="status"><span class="spin" aria-hidden="true"></span>Checking your link</div>
<div data-state="ready" hidden><h1 data-ready-title>You’re invited.</h1><p data-ready-text>Your gym has added you to Fitlytix. Continue to choose your password.</p>${problem('ready-problem')}<button class="btn go wide" type="button" id="continue"><span class="spin" aria-hidden="true"></span><span class="label">Continue</span></button></div>
<div data-state="form" hidden><p class="from-gym" data-gym hidden><span class="face" aria-hidden="true"></span><span data-gym-name></span></p><h1 data-title>Choose a password.</h1><p data-text></p>
<form class="form" id="password-form" novalidate>
<div class="field"><label for="account-email">Your email</label><input id="account-email" name="username" type="email" autocomplete="username" readonly tabindex="-1"></div>
<div class="field"><label for="password">New password</label><div class="secret"><input id="password" name="new-password" type="password" autocomplete="new-password" required aria-describedby="rules password-error"><button type="button" aria-pressed="false" aria-label="Show the password" data-show><span class="hidden-eye">${icon('eye', 22)}</span><span class="shown">${icon('eyeOff', 22)}</span></button></div>
<ul class="rules" id="rules">${each([['length', '8 characters'], ['letter', 'a letter'], ['number', 'a number']], ([rule, text]) => `<li data-rule="${rule}">${icon('check', 16)}${text}</li>`)}</ul><p class="wrong" id="password-error" hidden></p></div>
${problem()}${submit('Save password')}</form></div>
<div data-state="success" hidden tabindex="-1">${mark('check')}<h1 data-done-title>You’re ready.</h1><p data-done-text></p>${steps(['Open Fitlytix on your phone', 'Sign in with <b data-done-email>your email</b> and your new password'])}${stores()}</div>
<div data-state="error" hidden>${mark('clock', 'wait')}<h1 data-error-title>This link has expired.</h1><p data-error-text>Links work once and stop after a while, for safety.</p>${button('/forgot-password/', 'Send me a new link').replace('"btn go"', '"btn go wide"')}</div>`),
};

export const forgot: Page = {
  path: '/forgot-password/', kind: 'account', title: 'Reset your password | Fitlytix', description: 'Get a link to choose a new Fitlytix password.', scripts: ['forgot'],
  body: job(`<div data-form><h1>Get a new link.</h1><p>Forgot your password, or your invite has expired? Enter the email your gym invited and we’ll send a link to choose a new password.</p>${needsScript}
<form class="form" id="reset" novalidate>${field('email', 'Email', { type: 'email', auto: 'username', mode: 'email', place: 'you@example.com' })}${problem()}${submit('Send the link')}</form></div>
<div data-sent hidden tabindex="-1">${mark('mail', 'wait')}<h1>Check your email.</h1><p>If <b data-email></b> has an account, a link is on its way. It works once, for one hour.</p>${steps(['Open the email from Fitlytix', 'Choose a new password', 'Sign in to the app'])}<p class="small after">Nothing after a few minutes? Look in spam, or <button type="button" class="more" data-again>try another email</button></p></div>`),
};

export const expired: Page = {
  path: '/link-expired/', kind: 'account', title: 'Link expired | Fitlytix', description: 'This sign-in link has expired.',
  body: job(`${mark('clock', 'wait')}<h1>This link has expired.</h1><p>Links work once and stop after a while, for safety. A new one takes a minute.</p>${button('/forgot-password/', 'Send me a new link').replace('"btn go"', '"btn go wide"')}<p class="small after">Invited, but the email never came? Ask your trainer or gym to send it again.</p>`),
};

export const confirmDeletion: Page = {
  path: '/confirm-deletion/', kind: 'account', title: 'Confirm your request | Fitlytix', description: 'Confirm a request to delete a Fitlytix account.', scripts: ['confirm-deletion'],
  body: job(`<h1>Go ahead and delete?</h1><p>Nothing has changed yet. Press the button to go ahead with the request in the email you just opened. The email lists what it covers.</p>
<p class="note bad">Deleted accounts can’t be brought back.</p>${needsScript}
<form id="confirm" method="post" hidden><input type="hidden" name="token" id="token"><input type="hidden" name="pick" id="pick"><button class="btn danger wide" type="submit" id="send">Yes, go ahead</button></form>
<p class="after soft">Changed your mind? Close this page and nothing happens.</p>`),
};

// Every message is on the page and the script shows one, so none of them comes from the address.
const ENDS: [string, string, string, string, string][] = [
  ['done', mark('check'), 'It’s done.', '<p>Member accounts you picked are deleted. If you picked a trainer role, your access to that gym has ended, and your login is closed if it was your last one. A gym admin role has not changed: our support team will contact you.</p>', '<p class="note">Your gym keeps its record of sessions that took place, with your name removed. Deleted data clears from our provider’s backups on their normal cycle and is never restored.</p>'],
  ['already', mark('check'), 'Already done.', '<p>This account was deleted earlier. The link only works once, so there’s nothing left to do.</p>', ''],
  ['expired', mark('clock', 'wait'), 'This link has expired.', '<p>Links to confirm last seven days. Nothing has been deleted. Ask again and we’ll email you a new one.</p>', button('/delete-account/', 'Start again')],
  ['invalid', mark('warning', 'wait'), 'We don’t know this link.', '<p>It doesn’t match any request, and nothing has been deleted. Check you opened the newest email, or ask again.</p>', button('/delete-account/', 'Start again')],
  ['error', mark('close', 'bad-tick'), 'We couldn’t finish.', '<p>Something went wrong on our side. Open the link in your email again and it carries on where it stopped. If that doesn’t work, write to us and we’ll finish it by hand.</p>', button('/support/#write', 'Write to us')],
];
export const accountDeleted: Page = {
  path: '/account-deleted/', kind: 'account', title: 'Your deletion request | Fitlytix', description: 'What happened to a request to delete a Fitlytix account.', scripts: ['account-deleted'],
  body: job(each(ENDS, ([status, picture, title, text, extra]) => `<div data-status="${status}"${status === 'invalid' ? '' : ' hidden'}>${picture}<h1>${title}</h1>${text}${extra.replace('"btn go"', '"btn go wide"')}</div>`)),
};

export const deleteAccount: Page = {
  path: '/delete-account/',
  weight: 0.4,
  title: 'Delete your account | Fitlytix',
  description: 'Ask us to delete your FITLYTIX account and its data. No app and no sign-in needed. What is deleted, what is kept, and why.',
  scripts: ['delete-account'],
  body: `${floor(`<div class="two demo-top"><div><h1>Delete your account.</h1><p class="lead">For the FITLYTIX app and fitlytix.in. You don’t need the app or your password, only the email on your account.</p>
<ol class="job-steps"><li><span>Enter your email here</span></li><li><span>We email you every gym and role on it, with a link for each</span></li><li><span>Open a link and confirm. Until you do, nothing changes</span></li></ol></div>
<div class="card"><div data-form><h2 class="sr">Ask us to delete it</h2>${needsScript}<form class="form" id="deletion" novalidate>${field('email', 'Email on your account', { type: 'email', auto: 'email', mode: 'email', place: 'you@example.com', hint: 'The email proves the account is yours. The links in it last seven days.' })}${problem()}${submit('Send me the links')}</form></div>
<div class="sent" data-sent hidden tabindex="-1">${mark('mail', 'wait')}<h2>Check your email.</h2><p class="lead">If <b data-email></b> has an account, the links are on their way. If you do nothing, your account stays exactly as it is.</p></div></div></div>`)}
<section class="part tight"><div class="wrap two side"><h2 class="stick">Or from the app</h2><div class="lines">
<div><h3>Members</h3><p>Open your profile and choose <b>Delete account</b>. Pick the gyms you’re leaving, then confirm from the email we send you.</p></div>
<div><h3>Trainers</h3><p>Open your profile, choose to leave a gym or delete your account, and pick the gym. Your access ends straight away and the gym is told.</p></div>
<div><h3>Gym owners and admins</h3><p>Ask us from your profile or <a href="mailto:${EMAIL}">by email</a>. A gym can’t be left without an admin, so we sort it out with you directly.</p></div></div></div></section>
<section class="part tight"><div class="wrap two side"><h2 class="stick">What gets deleted</h2><div class="lines">
<div><h3>If you’re a member</h3><p>Your account at the gyms you pick, with your name, email and phone number, your profile, goals, fitness level and injury notes, your body measurements and progress, and the workouts and meal plans you were given. Your login goes too, once no other gym is left on it.</p></div>
<div><h3>If you’re a trainer</h3><p>Your access to that gym ends. The gym keeps its record of the sessions you ran and the clients you looked after, because that’s its own business record. If it’s your only gym, your login is closed and your contact details are erased too. For full erasure, email us.</p></div></div></div></section>
<section class="part tight"><div class="wrap two side"><h2 class="stick">What stays, and why</h2><div class="lines">
<div><h3>Sessions that took place</h3><p>With your name removed. They’re the gym’s attendance record and can’t be traced back to you.</p></div>
<div><h3>A note that we did it</h3><p>With your email removed, as proof that your request was honoured.</p></div>
<div><h3>Backups, for a while</h3><p>Deleted data stays in our database provider’s backups until they expire on their normal cycle. It’s never restored into the app.</p></div>
<div><h3>Your other gyms</h3><p>Accounts at other gyms on the same email aren’t touched unless you pick them too.</p></div></div></div></section>
<section class="part tight"><div class="wrap narrow"><p class="note bad">Deleting is permanent. Once you confirm, we can’t bring back your account, history or plans. If you want a copy, <a href="/support/#data">ask for it first</a>.</p><p class="after soft">Questions? Email <a href="mailto:${EMAIL}">${EMAIL}</a> or read the <a href="/privacy/">privacy policy</a>.</p></div></section>`,
};

export const lost: Page = {
  path: '/404.html', title: 'Page not found | Fitlytix', description: 'This page has moved or never existed.', scripts: ['home'],
  body: `<section class="floor open hero lost"><div class="wrap"><p class="lost-number" aria-hidden="true">404</p><h1>This one was missed.</h1><p class="lead">The page has moved or never existed. If you came from an email, the link may have expired.</p><div class="row">${button('/', 'Go to the front page')}${button('/forgot-password/', 'Get a new link', { kind: 'soft' })}</div></div>${month()}</section><section class="part tight"><div class="wrap"><p>Looking for something? <a href="/support/">Tell us what it was</a>.</p></div></section>`,
};
