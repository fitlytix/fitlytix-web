# The body in 3D

The same body as in the app (`src/anatomy` in the app's repository, taken at commit `4eedb3c`). The home page shows a
still picture of it. The body itself, about 1.1 MB, is only fetched when somebody touches the picture or picks a muscle.

| File | From the app | Changed here |
|---|---|---|
| `engine.js`, `pace.js`, `meta.js` | as they are | nothing |
| `model.js` | `model.js` | takes bytes as well as base64 |
| `stage.js` | `stage.js` | can start still, light a muscle without going to it, and say hello |
| `player.js` | `player.js` | `inPage`: one finger up or down and the wheel scroll the page instead of the body |
| `assets/body/body.bin` | `bodyData.js` | the same numbers, packed for the web by `tools/body.ts` |
| `assets/body/relief.webp` | `bodyRelief.js` | half the size |
| `assets/screens/figure.*` | | the still picture, drawn by the same code |

Every change is marked `website:` in the code. After the body changes in the app, copy the files again, make the same
changes, and run:

```
node tools/body.ts "<the app's folder>"
```

That also writes `src/muscles.ts`: what each muscle does and which exercises train it, worked out by the app's own
`regions.js` from the list of exercises every gym starts with.

## Whose it is

BodyParts3D, © The Database Center for Life Science, licensed under
[CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). What was changed: its shape, detail and
colours. **That line has to stay on every page that shows the body.**
