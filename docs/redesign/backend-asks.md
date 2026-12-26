# Backend asks

Nothing here is needed for the new site to work. The schema, row level security, sign-in, emailed links and every request
to Supabase are as they were. These are changes that would make the site, or what it can honestly say, better. The most
useful come first.

## 1. Send invites straight to the page that opens them

`invite-client` asks to come back to `https://fitlytix.in?type=client`, and `invite-trainer` to `https://fitlytix.in`. The front page then
has to notice and pass people on to `/welcome/`.

**Ask:** use `https://fitlytix.in/welcome/?type=client` and `https://fitlytix.in/welcome/`. Both are already in the list of redirect
addresses in `emails/README.md`; check that they are in the dashboard too.

**Then** the small script that runs first on the front page can go, once invites sent before the change have expired.

## 2. Give the other emails the new look

The three emails Supabase sends are done (`emails/`), and changed again in this round. Five more are written inside functions in the
app's repository and still look like the old brand: `confirm-deletion`, `request-account-exit`, `notify-client-transfer`, `notify-deletion-request` and
`notify-demo-request`.

**Ask:** move them to the same frame. `email()` in `src/emails.ts` can be copied as it is.

## 3. Answer people who book a demo

`notify-demo-request` emails the team. The person who filled in the form gets nothing but the thank-you on the page.

**Ask:** a short email to them too: we have it, here is when to expect us, here is our WhatsApp.

## 4. Protect the demo form from bots

Anyone with the public key can add rows to `demo_requests`, as it has to be for a form without sign-in. Deletion requests are already
limited to five an hour for each address. Demo requests have no limit that I could find.

**Ask:** the same kind of limit, or a captcha that is checked by a function before the row is added.

## 5. Let an owner download everything

The site says "The records are yours", and that we settle how a gym gets them before anything is deleted. Today a person does that by hand.

**Ask:** an owner-only export of members, sessions, notes, measurements and plans. "Download it any day you like" is a much stronger
promise than the one we can make now.

## 6. Two things the old site promised

The app does not do these, so the site no longer says so. If you want them back, they have to be built first.

| Promise | What it would take |
|---|---|
| A leaderboard members can see | A view that shows members each other's ranking and nothing else, and a way to opt out. Today rankings are for owners |
| Reports across all branches | Totals over every gym an owner runs. Today an owner switches between branches and sees one at a time |

## 7. A new invite for one that expired

Somebody whose invite is too old can get in with "Forgot password", and the site sends them there. Owners can cancel a trainer's
invite in the app but not send it again.

**Ask:** "Send again" beside a waiting invite.
