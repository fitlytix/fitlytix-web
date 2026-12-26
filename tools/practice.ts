// A practice Supabase for `npm run serve`. Forms, invites and resets can be tried from start to finish, and nothing leaves this computer.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { ORIGIN, SUPABASE_URL } from '../src/facts.ts';
import { person, session, type Role } from '../tests/supabase.ts';

/** Points a page or a script at this server instead of the real Supabase. */
export const practise = (text: string, host: string): string => text.replaceAll(SUPABASE_URL, `http://${host}/practice`);
/** An email as somebody gets it, with this copy's pictures and a button that opens this copy's pages. */
export const practiseEmail = (text: string, host: string): string => text.replaceAll(ORIGIN, `http://${host}`).replaceAll(/\{\{ *\.TokenHash *\}\}/g, 'trainer').replaceAll(/\{\{ *\.ConfirmationURL *\}\}/g, `http://${host}/`);

const read = async (req: IncomingMessage): Promise<string> => {
  let all = '';
  for await (const part of req) all += String(part);
  return all;
};
let role: Role = 'trainer';

/** Says yes to everything, except a link with "used" in it. A link with "member" in it belongs to a member. */
export async function answer(req: IncomingMessage, res: ServerResponse, path: string): Promise<void> {
  const sent = await read(req), name = path.split('/').pop() ?? '';
  const say = (status: number, body?: unknown): void => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(body === undefined ? undefined : JSON.stringify(body)); };
  console.log(`practice: ${req.method} ${name} ${name === 'user' && req.method === 'PUT' ? '(a password)' : /requests$|recover/.test(name) ? sent : ''}`);
  switch (name) {
    case 'verify': {
      if (/"token_hash":"[^"]*used/.test(sent)) { say(403, { code: 'otp_expired', message: 'Email link is invalid or has expired' }); return; }
      role = /"token_hash":"[^"]*member/.test(sent) ? 'client' : 'trainer';
      say(200, session(role)); return;
    }
    case 'user': say(200, person(role)); return;
    case 'gyms': say(200, { name: 'Apex Strength Club' }); return;
    case 'recover': say(200, {}); return;
    case 'demo_requests': case 'deletion_requests': say(201); return;
    case 'trainer_invites': case 'logout': say(204); return;
    case 'confirm-deletion': res.writeHead(303, { location: '/account-deleted/?status=done' }).end(); return;
    default: say(404, { message: `Practice doesn't know ${name}` });
  }
}
