# Fitlytix on the web: vision

This is the second round. The first one looked new but still spoke with the old site's words, and its best idea (a bar for every
session) needed explaining. This one starts again from what a gym owner lies awake over.

## Who comes here

| Who | How they arrive | What they need in the first ten seconds |
|---|---|---|
| **Gym owner** | A friend, WhatsApp, search, on a phone between two sessions | What it is, whether it fixes something that hurts, what it costs |
| **Trainer** | Sent by the owner, a little suspicious | That it makes the hour on the floor easier, not that it watches them |
| **Member** | An invite email, or a link that has stopped working | To get in. Then what the app does for them |
| **Anyone deleting an account** | The app, Google Play, an email | A plain answer and one button |

Owners pay, so the public site speaks to them first. Trainers and members decide whether an owner stays, so each gets a page of
their own. Everybody else came to finish one job, and those pages do only that job.

## The idea

> **Be the gym nobody quits.**

An owner doesn't want software. They want members who stay. Members leave a gym for three reasons, and an owner has heard each of
them out loud:

| What the member says | What Fitlytix gives the owner to answer with |
|---|---|
| "I don't see any change." | Every weight, measurement and lift becomes a chart in the member's own app |
| "My trainer left." | The records belong to the gym. Pick a new trainer, and the whole history moves across |
| "I stopped going, and nobody asked." | After seven days without a session, the name comes up on the owner's phone |

That is the site's whole argument. Everything else is proof.

## How it shows that

**A gym you can touch.** The site opens on a small gym standing on a phone. Twenty-six members trained this week. Two didn't: they
stand outside, grey. Say hi to one, and they walk back in, in colour. It is the product in one gesture, and it needs no
explanation. It is drawn live in 3D by code written for this site, and it is a still picture until the page has settled, or for good
on a phone that can't draw it smoothly.

**One workout, four phones.** Before, during, after, all day. Each step is one short title, one line and one screen: the trainer's
phone, then the member's, then the owner's. The colour of the phone tells you whose it is.

**Phones that look like phones.** The frame is drawn to the measurements of an iPhone 17 Pro: its screen of 402 × 874 points, its
corners, the thickness of its glass and metal, the buttons where they belong, and the camera and sensors in the pill at the top. The
photos of the app were taken at exactly that size, with the room the app leaves for the camera, so nothing is squeezed to fit.

**Your colour, everywhere.** Five of the app's 35 looks: Gold, Sand, Volt, Sprint, Court. Tap one and everything follows: the page, the
photo in every phone, the 3D body, and the gym with the people in it. The next page remembers.

## Rules

1. **Say it once, in words a person would say.** Short words. One idea in a sentence. If a heading needs the paragraph under it
   to make sense, the heading is wrong.
2. **Show the real thing.** Every phone holds a photo of the real app, at a made-up gym. No invented numbers, no made-up reviews.
3. **Let people try it.** Bring a member back, hand five over, tick a set, turn the body, pick a colour, slide to a price.
4. **Say only what is true.** What the app can't do, the site doesn't promise.

## Design system

The site wears the app's looks, so somebody who taps an invite and then opens the app never feels they changed company.

| Token | Gold (the first look) | Use |
|---|---|---|
| Page / card | `#F8F6F1` / `#FFFFFF` | Reading. Cards are white on a tinted page, and tinted on a white one |
| Floor | `#2A241C` | The deep panel: the 3D body, the foot of the page |
| Accent | `#F3BC45` | What you press, and what is done. Never decoration |
| Accent text | `#7C5706` | Links and small text in the accent colour |
| Ink / soft ink | `#1E1A15` / `#625B50` | Text |
| Red | `#B9152E` | Missed, wrong, delete. Nothing else |

No page names a colour. Everything asks for a role (page, floor, accent, text), and a look fills the roles in with the values the app
works out for itself. Every page is tested for contrast in every look.

**Type.** Encode Sans, the app's typeface, as one variable font. Headlines are its widest, heaviest cut. Reading text is its normal
width. One family, two voices. Until it has arrived, a font the phone already has stands in, set to the same width, so nobody loses their
place.

**Shape.** Big soft cards. Buttons 54px tall, 44px where space is tight. Lines between the rows of a list, instead of a box round each.

**People.** Little sculpted people, with skin and hair you see in an Indian gym, stand in for stock photos. They are drawn by the same code
as the gym at the top, they wear the look's colour, and they turn up where a page would otherwise be cold: the end of a page, an
invite, a dead link.

**Movement.** The gym moves, because it is a gym. Things you press answer straight away. Nothing else moves by itself, and nothing at all
moves for people who ask their device for less motion.

**Words.** Simple Indian English, sentence case. "Members" everywhere, because that is what owners call them. No "seamless", no
"empower", no exclamation marks.

## The site

```
/                     The gym, one workout on four phones, why members quit, the body in 3D, five colours, the price
/for-gyms/            Owners: what needs you, a trainer leaving in three steps, how each trainer is doing, who sees what
/for-trainers/        Tick a set, know people before they walk in, set it up once, what the owner can see
/for-members/         Is it working, food from your own kitchen, know what you train, got an invite?
/features/            Everything it does, with search, folded away on a phone
/pricing/             Slide to your number of trainers, then the three plans
/demo/                What happens on the call, and a short form
/faq/                 Every question, with search
/support/             Pick what went wrong, get the fix
/sign-in/             Sign-in happens in the app. This says so, and helps if you can't get in
/privacy/ /terms/     Same words as before, easier to read
/delete-account/      Three steps, then what goes and what stays
/welcome/  /forgot-password/  /link-expired/  /confirm-deletion/  /account-deleted/     One job each
```

Every address that worked before still works.

## How it's built

GitHub Pages serves the root of `main` with no build step, so the finished pages are plain HTML in the same folders, made from typed
templates in `src/` by `npm run build`. The build fails if the pages and the source disagree, or if a link, an anchor or a picture is missing.

- No framework and no third-party requests: the font, the scripts and the pictures all come from fitlytix.in.
- Pages read and navigate without JavaScript. Forms and account links need it, as before.
- Pictures come in five looks, and a visitor only ever downloads the one they see.
- The 3D gym and the 3D body are pictures first. The gym is fetched when the page has settled, the body when somebody touches it.
- The three emails Supabase sends, the icons and the picture that shows when a link is shared come from the same source, so they can't
  drift away from the site.
- The database, sign-in, emailed links and every request to them are exactly as they were.
