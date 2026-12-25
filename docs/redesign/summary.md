# The new fitlytix.in: summary

**Where it stands:** finished and tested on this computer, on the branch `redesign/v2`. Nothing has been pushed, no pull request is open,
and the live site is unchanged.

**To look at it:** run `npm run serve` in this folder and open http://127.0.0.1:4180. Click anything: that copy talks to a
practice database on this computer, so no form, invite or password there touches the live one.

| To see | Open |
|---|---|
| A trainer's invite | http://127.0.0.1:4180/welcome/?token_hash=trainer&link=invite |
| A member's invite | http://127.0.0.1:4180/welcome/?token_hash=member&link=invite |
| A password reset | http://127.0.0.1:4180/welcome/?token_hash=trainer&link=recovery |
| A link that has been used | http://127.0.0.1:4180/welcome/?token_hash=used&link=invite |
| Confirming a deletion | http://127.0.0.1:4180/confirm-deletion/?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=all |
| The three emails | Open the files in `emails/` in a browser |

## Before and after

![Home and pricing on a computer, before and after](before-after-desktop.webp)

![Home, demo, invite and support on a phone, before and after](before-after-phone.webp)

| | Before | Now |
|---|---|---|
| **First words** | "One app to run your whole gym" | "Every rep on the record." The same line as the app |
| **Look** | Black, with every section in the same dark cards | The app's Gold two-tone: warm white pages, with a deep brown panel for what matters most |
| **The product** | Phone screens drawn in code | Photos of the real app, from its newest version, at a made-up gym |
| **Trying it** | Not possible | Hand five members to another trainer, log a set, pick a look, turn the 3D body, slide to your price |
| **Who it speaks to** | One page for everyone | A page each for owners, trainers and members |
| **Getting in** | No sign-in page | `/sign-in/` explains that you sign in from the app, and helps when you can't |
| **Features, questions** | Long pages | Searchable, and you can show one role's only |
| **Support** | A menu of cards: email, sign-in, deletion, WhatsApp | "What's gone wrong?" with the fix for each, then the ways to contact us |
| **Emails** | Black, in the old look | The same look as the site and the app |
| **Other companies' servers** | Google Fonts and jsDelivr on every visit. The privacy policy lists neither | None |

### Speed

A phone with a slow connection (1.6 Mbps) and a processor four times slower than this computer's. The middle of three runs.

| Page | Downloaded before | Now | Main content on screen |
|---|---|---|---|
| Home | 163 KB | 113 KB | About 0.2 s later than before |
| Pricing | 170 KB | 65 KB | The same |
| Invite | 190 KB | 114 KB | The same to 0.3 s later |

Nothing jumps while a page loads. The front page has more on it than before, and keeps that slow phone busy for about a third of a second
instead of a sixth.

## What I decided

1. **The site wears the app's look.** Somebody who taps an invite and then opens the app shouldn't feel they changed company.
2. **The trainer who leaves comes first.** It's the thing owners fear and the thing Fitlytix does best, so it is the first
   thing you can try.
3. **Real photos only.** They come from the app's own code at its newest commit (`ad3f625`), running on this computer with
   invented people. No real gym or member appears anywhere.
4. **One password box with a "show" button** instead of typing it twice. The rules tick themselves off as you type.
5. **Finished pages are still plain files in this folder**, because that is how GitHub Pages publishes the site today. They are now made
   from `src/`, so a price or a phone number is changed in one place.
6. **Privacy policy and terms keep every word** of Version 1.1. Only the layout is new, and a test compares the text.
7. **Plain words when something fails.** Losing the connection while saving a password, or asking for deletion too often, now says
   so. Before, people saw "Failed to fetch" or a general error.

## What I took out because the app doesn't do it

- A leaderboard for members. Rankings exist, for owners only.
- Reports across all branches. An owner switches between branches and sees one at a time.

If you want them back, `backend-asks.md` says what they need.

## Please check these

1. **How gyms pay.** The old pricing page promised monthly or yearly billing with a GST invoice each time. The old questions page said payment
   options were still being finalised. The new site says the first, everywhere. Is that settled?
2. **More than 10 trainers at one location** has no listed price. The slider says "Let's talk".
3. **App store links.** None are filled in, so no store buttons show. Put them in `STORES` in `src/facts.ts` and the buttons appear in three places.
4. **When to go live.** The photos show the redesigned app. Publish the site with that release, or after it.

## Going live, when you're happy

1. Say so, and I'll push the branch and open the pull request. Merging it publishes the site.
2. Paste the three files in `emails/` into Supabase, with the subjects in `emails/README.md`. Do this **after** the site is live, because the
   emails show a logo that the new site carries.
3. Send yourself one invite and one password reset, and press the button in both.

Emails that are already in people's inboxes keep working. No address has moved.

## How it was tested

| | Desktop | Android phone | iPhone |
|---|---|---|---|
| Browser | Chrome's engine, 1440 × 900 | Chrome's engine, 390 × 844 | Safari's engine, 390 wide |
| Result | Passed | Passed | Passed |

That is 274 checks on desktop and Android together and 131 on iPhone, none failing.

- **Same requests as before.** The old site was recorded in 12 situations: trainer and member invites, old links and new ones, a reset, a
  refresh halfway, a demo, a deletion and its confirmation. The new site sends Supabase exactly the same thing in each.
- **When things go wrong.** Used links, no connection, Supabase down, too many tries, a password it refuses, a shared computer.
- **Every page, on every screen.** Nothing runs off the side from 320 to 1920 pixels wide, no errors, no requests to anyone else, readable
  by screen readers and at good contrast (WCAG 2.2 AA). All seven looks too.
- **The tests can fail.** I broke ten things on purpose, one at a time. Nine were noticed. The tenth, pale text inside folded answers, wasn't, so
  the test now opens them, and it is.
- Types, lint and page markup are clean, and the build stops if a page and its source disagree.

**Not tested:** a real phone in the hand (the iPhone checks ran in Safari's engine, not on an iPhone), and a real email from the live
Supabase. Nothing was sent to it at any point.

`npm run verify` runs it all again, apart from the iPhone (see the README for that one).
