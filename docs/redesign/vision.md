# Fitlytix on the web: vision

## Who comes here

| Who | How they arrive | What they need in the first ten seconds |
|---|---|---|
| **Gym owner** | A friend, WhatsApp, search, on a phone between sessions | What it is, whether it fixes the thing that hurts (a trainer leaves and the members go too), what it costs |
| **Trainer** | Sent by the owner, a little suspicious | That it makes the hour on the floor easier, not that it watches them |
| **Member** | An invite email, or a link that has stopped working | To get in. Then what the app does for them |
| **Anyone deleting an account** | The app, Google Play, an email | A plain answer and one button |

Owners pay, so the public site is written to them first. Trainers and members decide whether an owner stays, so
each gets a page of their own. Everyone else came to finish one job, and those pages do only that job.

## The idea

> **Every rep on the record.**

A gym's memory lives in notebooks, chats and the heads of trainers who may leave. Fitlytix is the training book the
gym keeps. The app already says this on its front door. The website now says the same thing, and then proves it by
showing the app instead of describing it.

Three rules follow from that:

1. **Show the real thing.** Every phone on the site holds a photo of the actual app, at a demo gym. No drawings of screens
   that don't exist, no invented numbers, no made-up quotes.
2. **Let people try it.** You can log a set, hand five members to another trainer, turn the app's 3D body round and
   change the look of the whole page before you talk to anyone.
3. **Say only what is true.** Where the old site promised something the app doesn't do, the promise is gone
   (see `summary.md`).

## How it should feel

Like a well-run gym floor at six in the morning: calm, solid, everything in its place. Confident enough to be brief.

## Design system

The site wears the app's **Gold two-tone** look, so a member who taps an invite and then opens the app never feels
they changed company.

**The floor.** The app puts the one thing that matters on a deep brown panel with rounded lower corners and light coming
from one corner. That is the site's stage too: each page opens on the floor, and it returns only for the moments that
deserve it. Everything else is a warm white page. Pages that people reach from an email are plain white from top to bottom:
they have one job, and nothing on them competes with it.

**Towers.** The logo is a row of bars, and the app draws every session as a bar: solid is done, outlined is booked, short and
red is missed. On the site they are the illustration. The skyline under the first headline is a real month at the demo gym,
one tower per session, and you can touch any of them.

**One bright colour.** Gold means "press this" or "this is done". It isn't decoration.

| Token | Value | Use |
|---|---|---|
| Floor | `#2A241C` to `#4D412F` | The stage |
| Gold | `#F3BC45` | Buttons, ticks, done |
| Deep gold | `#7C5706` | Links and small gold text on white (6:1) |
| Page / surface | `#F8F6F1` / `#FFFFFF` | Reading |
| Ink / soft ink | `#1E1A15` / `#625B50` | Text (16:1 and 6:1) |
| Red | `#B9152E` | Missed, wrong, delete. Nothing else |

**Type.** Encode Sans, the app's typeface, as one variable font. Headlines are its widest, heaviest cut, tight and in sentence
case; reading text is its normal width. One family, two very different voices. No small spaced-out capitals.

**Shape.** Cards have a 20px radius and a soft warm shadow. Buttons are at least 52px tall with a 14px radius. A list is a
list with lines between the rows, not a grid of boxes.

**Looks.** The app has 35, and people choose their own. Seven of them can be tried on the front page, and the whole page
changes with them. That works because no colour is written into a page: everything asks for a role (page, floor, accent, text)
and a look fills the roles in. Every look is tested for contrast.

**Movement.** The towers rise once. Things you press answer straight away. Nothing else moves by itself, and nothing moves
for people who ask their device for less motion.

**Words.** Short, spoken, specific. Sentence case. "Members" to owners, "clients" to trainers, as in the app. No
"seamless", no "empower", no exclamation marks.

## The site

```
/                     The whole story: what it is, what happens when a trainer leaves, one evening at the gym,
                      a set you can log, seven looks to try on, the body in 3D, the price
/for-gyms/            Owners: what needs you today, handing members over, attendance, who sees what, your data
/for-trainers/   new  The hour on the floor, plans, food, clients
/for-members/    new  Today, food, progress, the body in 3D
/features/            Everything it does, on one searchable page
/pricing/             Slide to your number of trainers, get your plan
/demo/                What happens on the call, and a short form
/faq/                 Every question, with search
/support/             Pick what went wrong, get the fix
/sign-in/        new  Sign-in happens in the app. This says so, and helps if you can't get in
/privacy/ /terms/     Same words, easier to read
/delete-account/      Same process, clearer
/welcome/  /forgot-password/  /link-expired/  /confirm-deletion/  /account-deleted/     One job each
```

Every address that worked before still works.

## How it's built

The live site is GitHub Pages serving the root of `main`, with no build step. That can't change from here without taking
the site down, so the finished pages are still plain HTML in the same folders. What's new is where they come from:
typed templates in `src/`, turned into pages by `npm run build`. The build fails if the pages and the source disagree.

- No framework and no third-party requests: the font, the scripts and the images are all served from fitlytix.in. The privacy
  policy lists who we share data with, and now the pages match it.
- Pages read and navigate without JavaScript. Forms and account links need it, as before.
- The 3D body is a picture until somebody touches it. Only then does the phone fetch the real one.
- The three emails Supabase sends, the icons and the picture that shows when a link is shared come from the same source, so they
  can't drift away from the site.
- The database, sign-in, emailed links and every request to them are exactly as they were.
