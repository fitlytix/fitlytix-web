// The app's 3D body, fetched the first time somebody touches the picture of it. src/client/home.ts asks for this file then.
import { META } from '../body/meta.js';
import { openBody, type Player, type Touched } from '../body/player.js';

const STRIDE = 20;
/** Turns the packed file back into the numbers the app draws from. tools/body.ts packs it. */
async function unpack(address: string): Promise<Uint8Array> {
  const answer = await fetch(address);
  if (!answer.ok || !answer.body) throw new Error(`The body answered ${answer.status}`);
  const packed = new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const { points, faces } = META as { points: number; faces: number }, out = new Uint8Array(points * STRIDE + faces * 7);
  let from = 0;
  const pairs = (count: number, start: number, every: number): void => {
    for (let i = 0, now = 0; i < count; i++) {
      const code = (packed[from + i] << 8) | packed[from + count + i], at = start + i * every;
      now = (now + ((code >>> 1) ^ -(code & 1))) & 65535;
      out[at] = now & 255;
      out[at + 1] = now >> 8;
    }
    from += count * 2;
  };
  for (const o of [0, 2, 4, 8, 10]) pairs(points, o, STRIDE);
  for (const o of [6, 7, 12, 13, 14, 15, 16, 17, 18, 19]) {
    for (let i = 0, now = 0; i < points; i++) { now = (now + packed[from + i]) & 255; out[i * STRIDE + o] = now; }
    from += points;
  }
  pairs(faces * 3, points * STRIDE, 2);
  out.set(packed.subarray(from), points * STRIDE + faces * 6);
  return out;
}

export interface Wanted { box: HTMLElement; points: string; relief: string; lit: string; onTouch: (hit: Touched | null) => void; onLost: () => void }
export interface Body extends Player {
  /** The layer to look at a muscle in: the one on show if it can be seen there, or its own. */
  layerFor(key: string, now: number): number;
  shows(key: string, layer: number): boolean;
}
const places = (META as { places: Record<string, { layer: number; layers: boolean[] }> }).places;

export async function start({ box, points, relief, lit, onTouch, onLost }: Wanted): Promise<Body> {
  const bytes = await unpack(points);
  let ready: () => void, failed: (why: Error) => void;
  const drawn = new Promise<void>((ok, no) => { ready = ok; failed = no; });
  const player = await openBody({ meta: META, points: bytes, relief }, {
    box, inPage: true, covered: { top: 0, bottom: 0 }, label: 'The muscles of the body, in 3D. Pick one from the list to see its exercises.',
    // The Gold look, as colours.js in the app works it out. `back` is the colour of the panel round it.
    colours: { back: [0x2a / 255, 0x24 / 255, 0x1c / 255], accent: [0.891, 0.523, 0.0657], rim: [0.456, 0.48, 0.524], shade: [0, 0, 0, 0.75], pale: 0 },
    say: (what, data?: Touched | string | null) => {
      if (what === 'ready') ready();
      else if (what === 'tap') onTouch(data as Touched | null);
      else { failed(new Error(typeof data === 'string' ? data : what)); onLost(); }
    },
  });
  player.pick(lit, null, true);
  await drawn;
  const shows = (key: string, layer: number): boolean => places[key].layers[layer];
  return Object.assign(player, { shows, layerFor: (key: string, now: number): number => (shows(key, now) ? now : places[key].layer) });
}
