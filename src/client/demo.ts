import { EMAIL } from '../facts.ts';
import { $, need } from './dom.ts';
import { add, busy, check, complain, done, forgive, isEmail, isPhone, quiet } from './form.ts';

const form = need<HTMLFormElement>('#demo'), send = need<HTMLButtonElement>('#send');
const value = (id: string): string => need<HTMLInputElement>(`#${id}`, form).value.trim();
const trainers = (): string => $<HTMLInputElement>('[name=trainers]:checked', form)?.value ?? '';
forgive(form);

// The pricing page says which plan somebody came from.
const PLANS: Record<string, string> = { solo: 'Just me', small: '2 to 5', gym: '6 to 10', large: 'More than 10', multi: 'More than one location' };
const wanted = PLANS[new URLSearchParams(location.search).get('trainers') ?? ''];
const choice = wanted ? $<HTMLInputElement>(`[name=trainers][value="${wanted}"]`, form) : null;
if (choice) choice.checked = true;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  quiet();
  const lead = { gym: value('gym'), name: value('name'), email: value('email'), phone: value('phone'), city: value('city'), trainers: trainers(), message: value('message') };
  const fine = check(form, [
    ['gym', !lead.gym && 'What’s your gym called?'],
    ['name', !lead.name && 'Who should we ask for?'],
    ['phone', !isPhone(lead.phone) && 'Enter a number we can call or WhatsApp, like 98765 43210.'],
    ['email', !isEmail(lead.email) && 'Enter an email address, like you@example.com.'],
    ['trainers', !lead.trainers && 'Pick the closest one. It decides the price.'],
    ['consent', !need<HTMLInputElement>('#consent', form).checked && 'Tick this so we’re allowed to reply.'],
  ]);
  if (!fine) return;

  busy(send, true, 'Sending');
  const answer = await add('demo_requests', lead);
  if (answer === 'ok') { done(); return; }
  busy(send, false, 'Book a demo');
  complain(answer === 'offline'
    ? `We couldn’t reach our server. Check your connection, and any ad blocker or VPN, then try again. If it keeps failing, email us at ${EMAIL}.`
    : `We couldn’t send that just now. Email us at ${EMAIL} and we’ll pick it up.`);
});
