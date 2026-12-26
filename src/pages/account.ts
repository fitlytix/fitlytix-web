// The pages people reach from an email. Each has one job. Their scripts are in src/client under the same names.
import { icon } from '../icons.ts';
import { button, each, field, noScript, phone, problem, scene, stores, submit } from '../parts.ts';
import { job, opening, type Page } from '../layout.ts';
import { EMAIL } from '../facts.ts';

const mark = (name: 'check' | 'mail' | 'clock' | 'close' | 'warning', cls = ''): string => `<span class="big-tick${cls && ` ${cls}`}">${icon(name, 34)}</span>`;
const steps = (list: string[]): string => `<ol class="job-steps">${each(list, (s) => `<li><span>${s}</span></li>`)}</ol>`;
const needsScript = noScript(`This page needs JavaScript. Turn it on, or write to ${EMAIL}.`);

export const signIn: Page = {
  path: '/sign-in/',
  weight: 0.5,
  title: 'Sign in to Fitlytix',
  description: 'You sign in to Fitlytix on your phone, with the email your invite came to. No invite, a dead link or a forgotten password? Get back in from here.',
  body: `${opening(`<h1>Sign in on your phone.</h1><p class="lead">Fitlytix is an app. Open it and use the email your invite came to. There is nothing to sign in to on this website.</p>${stores()}
<div class="help-lines"><h2 class="as-h3">Can’t get in?</h2>
<div><p><b>I have an invite</b><br><span class="soft">Press the button in the email and choose a password. Then sign in to the app.</span></p></div>
<div><p><b>I forgot my password, or my link doesn’t work</b><br><span class="soft">We email you a new link. It works for one hour.</span></p>${button('/forgot-password/', 'Send me a link')}</div>
<div><p><b>My invite never came</b><br><span class="soft">Look in spam, then ask your gym to check your email address.</span></p>${button('/support/#invite', 'More help', { kind: 'soft' })}</div>
<div><p><b>I don’t have an account</b><br><span class="soft">Your gym makes it for you. Do you run a gym? Let us show you around.</span></p>${button('/demo/', 'Book a demo', { kind: 'soft' })}</div></div>`, phone('signin', { eager: true }), 'signs')}`,
};

export const welcome: Page = {
  path: '/welcome/', kind: 'account', title: 'Set your password | Fitlytix', description: 'Set your Fitlytix password.', scripts: ['welcome'],
  body: job(`${needsScript}
<div data-state="loading" class="waiting" role="status"><span class="spin" aria-hidden="true"></span>Checking your link</div>
<div data-state="ready" hidden>${scene('hello')}<h1 data-ready-title>Welcome in.</h1><p data-ready-text>Your gym made you an account. Choose a password, and it’s yours.</p>${problem('ready-problem')}<button class="btn go wide" type="button" id="continue"><span class="spin" aria-hidden="true"></span><span class="label">Continue</span></button></div>
<div data-state="form" hidden><p class="from-gym" data-gym hidden><span class="face" aria-hidden="true"></span><span data-gym-name></span></p><h1 data-title>Choose a password.</h1><p data-text></p>
<form class="form" id="password-form" novalidate>
<div class="field"><label for="account-email">Your email</label><input id="account-email" name="username" type="email" autocomplete="username" readonly tabindex="-1"></div>
<div class="field"><label for="password">New password</label><div class="secret"><input id="password" name="new-password" type="password" autocomplete="new-password" required aria-describedby="rules password-error"><button type="button" aria-pressed="false" aria-label="Show the password" data-show><span class="hidden-eye">${icon('eye', 22)}</span><span class="shown">${icon('eyeOff', 22)}</span></button></div>
<ul class="rules" id="rules">${each([['length', '8 characters'], ['letter', 'a letter'], ['number', 'a number']], ([rule, text]) => `<li data-rule="${rule}">${icon('check', 16)}${text}</li>`)}</ul><p class="wrong" id="password-error" hidden></p></div>
${problem()}${submit('Save password')}</form></div>
<div data-state="success" hidden tabindex="-1">${scene('ready')}<h1 data-done-title>You’re in.</h1><p data-done-text></p>${steps(['Open Fitlytix on your phone', 'Sign in with <b data-done-email>your email</b> and your new password'])}${stores()}</div>
<div data-state="error" hidden>${scene('away')}<h1 data-error-title>This link is too old.</h1><p data-error-text>Each link works once, and only for a while. That keeps your account safe.</p>${button('/forgot-password/', 'Send me a new link').replace('"btn go"', '"btn go wide"')}</div>`),
};

export const forgot: Page = {
  path: '/forgot-password/', kind: 'account', title: 'Reset your password | Fitlytix', description: 'Forgot your Fitlytix password? We email you a link, and you choose another.', scripts: ['forgot'],
  body: job(`<div data-form><h1>Let’s get you back in.</h1><p>Forgot your password? Invite link not working? Type the email your invite came to, and we send you a fresh link.</p>${needsScript}
<form class="form" id="reset" novalidate>${field('email', 'Email', { type: 'email', auto: 'username', mode: 'email', place: 'you@example.com' })}${problem()}${submit('Send the link')}</form></div>
<div data-sent hidden tabindex="-1">${mark('mail', 'wait')}<h1>Check your email.</h1><p>We sent a link to <b data-email></b>, if there is an account on it. It works once, for one hour.</p>${steps(['Find our email', 'Choose a new password', 'Sign in to the app with it'])}<p class="small after">Not there yet? Look in spam too, or <button type="button" class="more" data-again>try another email</button></p></div>`),
};

export const expired: Page = {
  path: '/link-expired/', kind: 'account', title: 'Link expired | Fitlytix', description: 'This sign-in link has expired.',
  body: job(`${scene('away')}<h1>This link is too old.</h1><p>Each link works once, and only for a while. Getting a new one takes a minute.</p>${button('/forgot-password/', 'Send me a new link').replace('"btn go"', '"btn go wide"')}<p class="small after">Your invite never came? Ask your gym to check your email address and invite you again.</p>`),
};

export const confirmDeletion: Page = {
  path: '/confirm-deletion/', kind: 'account', title: 'Confirm your request | Fitlytix', description: 'Confirm a request to delete a Fitlytix account.', scripts: ['confirm-deletion'],
  body: job(`<h1>Delete it for good?</h1><p>Nothing is deleted so far. The email you came from lists what will go. If you’re sure, press the button.</p>
<p class="note bad">Nobody can bring a deleted account back, not even us.</p>${needsScript}
<form id="confirm" method="post" hidden><input type="hidden" name="token" id="token"><input type="hidden" name="pick" id="pick"><button class="btn danger wide" type="submit" id="send">Yes, delete it</button></form>
<p class="after soft">Want to think about it? Close this page, and everything stays as it is.</p>`),
};

// Every message is on the page and the script shows one, so none of them comes from the address.
const ENDS: [string, string, string, string, string][] = [
  ['done', mark('check'), 'It’s done.', '<p>What you had as a member is deleted. Were you a trainer there? You can’t open that gym any more, and if it was your only one, your login is closed.</p><p>If you’re an admin of a gym, nothing has changed there yet. We’ll write to you about it.</p>', '<p class="note">The gym still sees that a member’s sessions took place, but without the name. Safety copies at our database provider run out by themselves, and we never load them back.</p>'],
  ['already', mark('check'), 'Already done.', '<p>We took care of this earlier, and the link was good for one use. You don’t have to do anything.</p>', ''],
  ['expired', mark('clock', 'wait'), 'This link is too old.', '<p>It was good for seven days. Your account is still there, and nothing is deleted. Start again, and we send you a fresh one.</p>', button('/delete-account/', 'Start again')],
  ['invalid', mark('warning', 'wait'), 'We don’t know this link.', '<p>No request goes with it, so nothing was deleted. Look for the newest email from us, or start again.</p>', button('/delete-account/', 'Start again')],
  ['error', mark('close', 'bad-tick'), 'We couldn’t finish.', '<p>This one is our fault. Press the link in your email again, and it goes on from where it stopped. If that doesn’t help, write to us, and a person finishes it.</p>', button('/support/#write', 'Write to us')],
];
export const accountDeleted: Page = {
  path: '/account-deleted/', kind: 'account', title: 'Your deletion request | Fitlytix', description: 'What happened to a request to delete a Fitlytix account.', scripts: ['account-deleted'],
  body: job(each(ENDS, ([status, picture, title, text, extra]) => `<div data-status="${status}"${status === 'invalid' ? '' : ' hidden'}>${picture}<h1>${title}</h1>${text}${extra.replace('"btn go"', '"btn go wide"')}</div>`)),
};

export const deleteAccount: Page = {
  path: '/delete-account/',
  weight: 0.4,
  title: 'Delete your account | Fitlytix',
  description: 'Close your FITLYTIX account from here. You only need your email address. See what we delete, what has to stay, and how long it takes.',
  scripts: ['delete-account'],
  body: `<section class="open"><div class="wrap two form-first"><div class="open-words"><h1>Delete your account</h1><p class="lead">This is for accounts in the FITLYTIX app. All we need is your email address: no app, no password.</p>
<div class="demo-next"><ol class="numbered"><li><div><h2 class="as-h3">Type your email</h2><p class="soft">The one you sign in with.</p></div></li><li><div><h2 class="as-h3">Look in your inbox</h2><p class="soft">Our email lists each gym you belong to, and what you are there. Every one has its own link.</p></div></li><li><div><h2 class="as-h3">Say yes</h2><p class="soft">Only then do we delete anything.</p></div></li></ol></div></div>
<div class="card"><div data-form><h2 class="sr">Ask us to delete it</h2>${needsScript}<form class="form" id="deletion" novalidate>${field('email', 'Email on your account', { type: 'email', auto: 'email', mode: 'email', place: 'you@example.com', hint: 'The links in our email work for seven days.' })}${problem()}${submit('Send me the links')}</form></div>
<div class="sent" data-sent hidden tabindex="-1">${mark('mail', 'wait')}<h2>Check your email.</h2><p class="lead">We wrote to <b data-email></b>, if there is an account on it. Press a link in that email to go on. Leave it alone, and you keep your account.</p></div></div></div></section>
<section class="part tight"><div class="wrap two side"><h2 class="stick">Or do it in the app</h2><div class="lines">
<div><h3>Members</h3><p>Your profile has a <b>Delete account</b> button. Choose which gyms to leave. An email comes, and you say yes there.</p></div>
<div><h3>Trainers</h3><p>It’s in your profile too: leave one gym, or delete the account. You’re out from that moment, and the gym gets a message.</p></div>
<div><h3>Gym owners and admins</h3><p>Somebody has to run the gym, so we go through it with you. Ask from your profile, or <a href="mailto:${EMAIL}">by email</a>.</p></div></div></div></section>
<section class="part tight"><div class="wrap two side"><div class="stick"><h2>What we delete</h2><p class="soft after">Within 30 days of your yes.</p></div><div class="lines">
<div><h3>If you’re a member</h3><p>Everything you have at the gyms you choose. That is your name, email and phone number. What your trainer knew about you: profile, goals, fitness level, injuries. Your measurements and your progress. And the workouts and meal plans made for you. Once you have no gym left, your login goes as well.</p></div>
<div><h3>If you’re a trainer</h3><p>You can’t open that gym any more. The sessions you ran and the members you trained stay in the gym’s records, with your name, because they are part of its business. Was it your only gym? Then we also close your login and erase your contact details. To have everything erased, write to us.</p></div></div></div></section>
<section class="part tight"><div class="wrap two side"><h2 class="stick">What stays, and why</h2><div class="lines">
<div><h3>Sessions that happened</h3><p>The gym needs them for its attendance. If you were the member, your name comes off, and nobody can tell they were yours.</p></div>
<div><h3>A line that says it’s done</h3><p>So that we can prove we kept our word. Your email address isn’t in it.</p></div>
<div><h3>Safety copies, for a while</h3><p>Our database provider makes backups, and they run out by themselves. We never load them back into the app.</p></div>
<div><h3>Other gyms</h3><p>Did you use the same email somewhere else? That account stays, unless you choose it too.</p></div></div></div></section>
<section class="part tight"><div class="wrap"><div class="narrow"><p class="note bad">There is no way back. After your yes, the account, the history and the plans are gone. If you want a copy, <a href="/support/#data">ask for it first</a>.</p><p class="after soft">Not sure? Write to <a href="mailto:${EMAIL}">${EMAIL}</a>, or look at the <a href="/privacy/">privacy policy</a>.</p></div></div></section>`,
};

export const lost: Page = {
  path: '/404.html', title: 'Page not found | Fitlytix', description: 'This page has moved, or it was never here.',
  body: `<section class="open lost"><div class="wrap"><div>${scene('lost')}<h1>This page has gone quiet.</h1><p class="lead">It moved, or it was never here. If you came from an email, the link may be too old.</p><div class="row">${button('/', 'Go to the front page')}${button('/forgot-password/', 'Get a new link', { kind: 'soft' })}</div><p class="after soft">Looking for something? <a href="/support/#write">Ask us</a>.</p></div></div></section>`,
};
