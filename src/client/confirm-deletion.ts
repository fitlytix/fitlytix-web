// The last step before an account goes. It only ever happens because a person pressed the button: email scanners open links too.
import { SUPABASE_URL } from '../facts.ts';
import { need } from './dom.ts';

const asked = new URLSearchParams(location.search), token = asked.get('token') ?? '';
if (!/^[0-9a-f-]{36}$/i.test(token)) {
  location.replace('/account-deleted/?status=invalid');
} else {
  const form = need<HTMLFormElement>('#confirm'), button = need<HTMLButtonElement>('#send');
  form.action = `${SUPABASE_URL}/functions/v1/confirm-deletion`;
  need<HTMLInputElement>('#token').value = token;
  need<HTMLInputElement>('#pick').value = asked.get('pick') ?? '';
  form.hidden = false;
  form.addEventListener('submit', () => { button.disabled = true; button.textContent = 'Working on it'; });
  // The browser's Back button brings the page back as it was left.
  addEventListener('pageshow', () => { button.disabled = false; button.textContent = 'Yes, delete it'; });
}
