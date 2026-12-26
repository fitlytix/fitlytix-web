# The new fitlytix.in, second round: summary

**Where it stands:** finished and tested, on the branch `redesign/v3`. The live site still shows the first round, and changes when this
branch is merged into `main`, not before.

**To look at it:** run `npm run serve` in this folder and open http://localhost:4180. Click anything: that copy talks to a practice
database on this computer, so no form, invite or password there touches the live one.

**On your phone:** run `npm run phone` instead. It prints an address that opens on any phone on the same Wi-Fi, for as long as it runs.

| To see | Open |
|---|---|
| A trainer's invite | http://localhost:4180/welcome/?token_hash=trainer&link=invite |
| A member's invite | http://localhost:4180/welcome/?token_hash=member&link=invite |
| A password reset | http://localhost:4180/welcome/?token_hash=trainer&link=recovery |
| A link that has been used | http://localhost:4180/welcome/?token_hash=used&link=invite |
| Confirming a deletion | http://localhost:4180/confirm-deletion/?token=3f0e7a52-1c1f-4a83-9b0a-6b1b8c0c9f10&pick=all |
| The three emails | http://localhost:4180/emails/invite.html, http://localhost:4180/emails/recovery.html, http://localhost:4180/emails/confirm-signup.html |

## Before and after

![Home and pricing on a computer, before and after](before-after-desktop.webp)

![Home, demo, invite and members on a phone, before and after](before-after-phone.webp)

## What you asked for

| You said | What it is now |
|---|---|
| **The wording is mostly what I already had** | Written again from nothing. Against the site you had before the redesign, 1 word in 100 is still part of a shared run of five or more, and those are things like "the sessions you ran". Privacy and terms keep every word, because they are legal text |
| **The screenshots look forced into a frame** | The frame is drawn to an iPhone 17 Pro's own measurements, with its camera and sensors at the top. Every photo was taken again at exactly that screen's size, so nothing is stretched or cut to fit |
| **I don't like one bar, one session** | Gone. The site opens on a small gym standing on a phone, in 3D. Two members have stopped coming and stand outside, grey. Say hi, and they walk back in |
| **Gold, Sand and Volt first, five in all, and say there are 30 more** | Gold, Sand, Volt, Sprint, Court, in that order. Under them: "30 more colours are waiting in the app" |
| **The colour changes the page only** | Everything follows: the photo in every phone on every page, the 3D body, the gym and the people in it. The next page remembers |
| **I can't follow the evening at the gym** | One workout on four phones, side by side: before, during, after, all day. Each has a short title and one line |

## What I found myself

1. **The site never said why.** It listed what the app does. Now the front page is built on the three things members say when they quit, and
   the answer to each.
2. **Nobody could tell at a glance whose phone they were looking at.** The owner's is silver, the trainer's orange, the member's blue, on every page.
3. **Everything was words.** Small people, drawn for this site, now greet you on the quiet pages: an invite, a dead link, the end of a page.
4. **The deletion page was hard to follow.** Three steps, then what goes and what stays.
5. **Error messages** say what happened and what to do next, in everyday words.
6. **Small phones.** On the narrowest ones (320 pixels) the button at the top broke onto two lines, and so did a few others. Everything fits now.
7. **Slow phones and connections.** A slow phone used to work out the whole page before showing any of it. It shows the top first now, and
   does the rest in small steps. And on the trainers, members and demo pages the headline used to grow by a line when the font arrived, and
   pushed everything down. It stays where it is now.
8. **The three emails and the picture beside a shared link** have the new look and new words too.

## Speed

A phone with a slow connection (1.6 Mbps) and a processor four times slower than this computer's. The middle of seven runs, next to the
site that is live today.

| Page | First words, live | First words, new | Downloaded, live | Downloaded, new |
|---|---|---|---|---|
| Home | 1.27 s | 1.11 s | 271 KB | 480 KB |
| Pricing | 1.09 s | 1.10 s | 65 KB | 105 KB |
| Invite | 0.79 s | 0.84 s | 114 KB | 141 KB |

The front page downloads more, because of its real photos and the 3D gym. More than two thirds of that comes once the page is already there,
so nobody waits for it, and nothing jumps when it arrives. It does keep a slow phone busy for about a quarter of a second longer in all,
split into small steps so that taps come first. People who ask their phone to save data don't get the 3D gym, only its picture.

Every photo exists in five colours, so the pictures take 10 MB in the folder where they took 4. A visitor downloads only the colour they see.

## What I decided

1. **One promise: "Be the gym nobody quits."** Owners don't want an app. They want members who stay.
2. **No bars, charts or dashboards of our own.** Where the site shows a chart, it is a photo of the app's.
3. **The gym stays a still picture where it can't move smoothly and look sharp:** older phones, computers without a graphics card, people who
   save data. People who ask for less motion get the gym without the movement. If everything is busy just as the page opens, it tries once
   more a few seconds later.
4. **Real photos only.** They come from the app's own code at its newest commit (`ad3f625`), running on this computer with invented
   people. No real gym or member appears anywhere.
5. **Nothing on the pages names the phone.** It looks like the real one, but Apple's name isn't used to sell ours.
6. **Every address stays,** and so does everything the site sends to Supabase.

The app doesn't have a leaderboard for members or reports across branches, so the site still doesn't promise them. `backend-asks.md` says what
each would take.

## Please check these

1. **How gyms pay.** The site says 3 months free, then monthly or yearly, with a GST invoice for each payment. Is that settled?
2. **More than 10 trainers at one location** has no listed price. The slider says "Let's talk".
3. **App store links.** None are filled in, so no store buttons show. Put them in `STORES` in `src/facts.ts` and the buttons appear by themselves.
4. **The app's own front page** still says "Every rep on the record". If you like the new line, the app could say it too.

## Going live, when you're happy

1. Publish the redesigned app first, or on the same day: the photos show it.
2. Merge the pull request into `main`. That publishes the site within a few minutes.
3. Paste the three files in `emails/` into Supabase, with the subjects in `emails/README.md`. Do this **after** the site is live, because
   the emails show pictures that the new site carries.
4. Send yourself one invite and one password reset, and press the button in both.

Emails that are already in people's inboxes keep working. No address has moved.

## How it was tested

| | Passed | Failed |
|---|---|---|
| Computer (Chrome's engine) | 160 | 0 |
| Android (Chrome's engine) | 144 | 0 |
| iPhone (Safari's engine) | 143 | 0 |

A few more are skipped on each, because they are about something only the other size has, like the phone menu.

What they cover:

- **Same requests as before.** The site from before the redesign was recorded in 12 situations: trainer and member invites, old links and new
  ones, a reset, a refresh halfway, a demo, a deletion and its confirmation. The new site sends Supabase exactly the same thing in each.
- **When things go wrong.** Used links, no connection, Supabase down, too many tries, a password it refuses, a shared computer.
- **Every page, on every screen.** Nothing runs off the side from 320 to 1920 pixels wide, no errors, no requests to anyone else, readable
  by screen readers and at good contrast (WCAG 2.2 AA), in all five colours.
- **Slow connections.** Headlines keep their lines when the font arrives late, and the moving gym takes over from its picture without a hop.
- **The colours.** Every phone, the gym and the body change with them, and a visitor never downloads a colour they don't see.
- **The gym,** on a real graphics card: it runs at 60 pictures a second here, and bringing both people back works.
- Types, lint and page markup are clean, and the build stops if a page and its source disagree.

**Not tested:** a real phone in the hand (the iPhone checks ran in Safari's engine, not on an iPhone), and a real email from the live
Supabase. Nothing was sent to it at any point.

`npm run verify` runs it all again, apart from the iPhone (see the README for that one).
