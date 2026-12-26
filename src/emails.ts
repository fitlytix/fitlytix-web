// The three emails Supabase sends for us. `npm run build` writes them to emails/, and somebody pastes them into the dashboard
// (emails/README.md says where). Tables, and styles inside the tags, because Gmail and Outlook drop everything else.
import { each } from './parts.ts';
import { ORIGIN } from './facts.ts';

export interface Email {
  file: string;
  /** Where it goes: Supabase, Authentication, Emails. */
  template: string;
  subject: string;
  /** The grey line beside the subject in an inbox. */
  peek: string;
  /** The people at the top: assets/mail/<picture>.jpg, from tools/brand.ts. */
  picture: 'hello' | 'help' | 'ready';
  title: string;
  line: string;
  button: string;
  /** {{ .TokenHash }} and {{ .ConfirmationURL }} are filled in by Supabase. Never change these addresses without the pages. */
  href: string;
  steps?: string[];
  notes: string[];
}

const link = (href: string, label: string): string => `<a href="${href}" style="color:#7C5706; text-decoration:underline;">${label}</a>`;

export const EMAILS: Email[] = [
  {
    file: 'invite', template: 'Invite user', subject: 'Your gym has invited you to Fitlytix', picture: 'hello',
    peek: 'Choose a password, open the app, and you’re in.',
    title: 'Your gym is waiting for you.', line: 'They made you an account on Fitlytix. Choose a password, and it’s yours.',
    button: 'Choose a password', href: `${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=invite`,
    steps: ['Press the button and choose a password', 'Open Fitlytix on your phone', 'Sign in with this email'],
    notes: [
      `The link works once, for 24 hours. Too late? ${link(`${ORIGIN}/forgot-password/`, 'Get a new one')}.`,
      'Don’t know why you got this? A gym typed in your email address. You can leave it: without this link, nobody can use the account.',
    ],
  },
  {
    file: 'recovery', template: 'Reset password', subject: 'Choose a new Fitlytix password', picture: 'help',
    peek: 'Here is your link. It works for one hour.',
    title: 'Let’s get you back in.', line: 'You asked for a new password. Press the button and choose one.',
    button: 'Choose a new password', href: `${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=recovery`,
    notes: [
      'The link works once, for one hour.',
      `<b style="color:#1E1A15;">Wasn’t you?</b> Then leave this alone, and nothing changes. A new password takes this link, and only you have it. If these emails keep coming, ${link(`${ORIGIN}/support/`, 'tell us')}.`,
    ],
  },
  {
    // Fitlytix is invite-only, so nobody gets this today. It is here so that Supabase's own plain email never goes out.
    file: 'confirm-signup', template: 'Confirm signup', subject: 'Is this your email? One press to finish', picture: 'ready',
    peek: 'One press, and your Fitlytix account is ready.',
    title: 'Is this your email?', line: 'Say yes, and your Fitlytix account is ready.',
    button: 'Yes, it’s mine', href: '{{ .ConfirmationURL }}',
    notes: ['The link works once, for 24 hours. If you never asked for a Fitlytix account, you can leave this email alone.'],
  },
];

const FONT = "font-family:'Segoe UI',Roboto,'Helvetica Neue',Helvetica,Arial,sans-serif;";
const table = (inside: string, style = '', attrs = ''): string => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}${style && ` style="${style}"`}>${inside}</table>`;
const foot = (href: string, label: string): string => `<a href="${ORIGIN}${href}" style="color:#625B50; text-decoration:underline;">${label}</a>`;

export const email = ({ template, subject, peek, picture, title, line, button, href, steps = [], notes }: Email): string => `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Supabase: Authentication, Emails, ${template}. Made from src/emails.ts: change it there. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${subject}</title>
</head>
<body style="margin:0; padding:0; background-color:#F8F6F1; -webkit-text-size-adjust:100%; ${FONT}">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">${peek}</div>
${table(`<tr><td align="center" style="padding:26px 14px 40px;">
${table(`
<tr><td align="center" style="padding:0 0 20px;"><a href="${ORIGIN}/" style="text-decoration:none;"><img src="${ORIGIN}/assets/mail/logo.png" width="156" height="40" alt="Fitlytix" style="display:block; border:0; width:156px; height:40px; color:#1E1A15; font-size:22px; font-weight:800;"></a></td></tr>
<tr><td bgcolor="#FFFFFF" style="background-color:#FFFFFF; border-radius:26px; overflow:hidden;">
<img src="${ORIGIN}/assets/mail/${picture}.jpg" width="520" alt="" style="display:block; border:0; width:100%; max-width:520px; height:auto; border-radius:26px 26px 0 0;">
${table(`<tr><td style="padding:28px 28px ${steps.length ? 14 : 28}px;">
<h1 style="margin:0; ${FONT} font-size:30px; line-height:1.14; font-weight:800; letter-spacing:-0.6px; color:#1E1A15;">${title}</h1>
<p style="margin:12px 0 24px; ${FONT} font-size:17px; line-height:1.5; color:#625B50;">${line}</p>
${table(`<tr><td align="center" bgcolor="#F2BE4A" style="background-color:#F2BE4A; border-radius:14px;"><a href="${href}" style="display:block; padding:17px 24px; ${FONT} font-size:17px; line-height:1.2; font-weight:700; color:#1E1A15; text-decoration:none; border-radius:14px;">${button}</a></td></tr>`)}
${steps.length ? table(each(steps, (s, i) => `<tr><td width="42" valign="top" style="padding:0 0 12px;">${table(`<tr><td align="center" height="30" bgcolor="#FBEFD7" style="height:30px; background-color:#FBEFD7; border-radius:9px; ${FONT} font-size:15px; line-height:30px; font-weight:800; color:#7C5706;">${i + 1}</td></tr>`, 'width:30px;')}</td><td style="padding:3px 0 12px; ${FONT} font-size:16px; line-height:1.5; color:#1E1A15;">${s}</td></tr>`), 'margin:26px 0 0;') : ''}
</td></tr>`)}
</td></tr>
<tr><td style="padding:24px 28px 0;">
${each(notes, (n) => `<p style="margin:0 0 14px; ${FONT} font-size:15px; line-height:1.55; color:#625B50;">${n}</p>\n`)}<p style="margin:4px 0 0; padding:16px 0 0; border-top:1px solid #E8E3D8; ${FONT} font-size:13px; line-height:1.5; color:#625B50;">Button not working? Copy this into your browser:<br><span style="color:#1E1A15; word-break:break-all;">${href}</span></p>
<p style="margin:18px 0 0; ${FONT} font-size:13px; line-height:1.5; color:#625B50;">${foot('/', 'fitlytix.in')} &nbsp; ${foot('/support/', 'Support')} &nbsp; ${foot('/privacy/', 'Privacy')}</p>
</td></tr>
`, 'max-width:520px;')}
</td></tr>`, 'background-color:#F8F6F1;', ' bgcolor="#F8F6F1"')}
</body>
</html>
`;
