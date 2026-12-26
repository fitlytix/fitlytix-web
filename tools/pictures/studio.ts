// Runs inside the browser that tools/gym.ts opens: the little gym and its people, posed for still pictures.
import type { Person } from '../../src/gym/cast.ts';
import { gymColours } from '../../src/gym/colours.ts';
import { coach, curl, press, quiet, wave, type Move } from '../../src/gym/moves.ts';
import { openPeople } from '../../src/gym/open.ts';
import { VIEWS, openGym, type View } from '../../src/gym/player.ts';
import { THICK } from '../../src/gym/things.ts';
import { LOOKS } from '../../src/looks.ts';

const TEE = 0.27, TANK = 0.035, TIGHTS = 0.115, SHORTS = 0.56;
type Who = Pick<Person, 'body' | 'skin' | 'hair'> & Partial<Person>;
const WHO = {
  arjun: { body: 'man', skin: '#b47e55', hair: ['short'], size: 1.03, top: 'ink', leg: TIGHTS, shoes: 'bright' },
  divya: { body: 'woman', skin: '#ae7a50', hair: ['tail'], size: 0.98, top: 'ink', leg: TIGHTS, shoes: 'bright' },
  karthik: { body: 'man', skin: '#a8714a', hair: ['short', 'beard'], top: 'bright' },
  priya: { body: 'woman', skin: '#b98459', hair: ['tail'], size: 0.97, top: 'bright', sleeve: TANK, leg: TIGHTS },
  vikram: { body: 'man', skin: '#8d5a38', hair: ['turban', 'beard'], size: 1.02, top: 'white', wrap: 'bright', bottom: 'dark' },
  tara: { body: 'woman', skin: '#c08d63', hair: ['bun'], size: 0.96, top: 'white', sleeve: TANK, leg: TIGHTS, bottom: 'bright' },
  sanjay: { body: 'man', skin: '#a06a43', hair: ['short', 'beard'], top: 'ink' },
  meera: { body: 'woman', skin: '#b98459', hair: ['bob'], top: 'ink' },
  rohan: { body: 'man', skin: '#c08d63', hair: ['short'], top: 'ink' },
  gautam: { body: 'man', skin: '#8d5a38', hair: ['short'], top: 'white' },
  harish: { body: 'man', skin: '#a8714a', hair: ['short', 'beard'], top: 'white' },
  ishita: { body: 'woman', skin: '#c79a72', hair: ['bun'], top: 'white', sleeve: TANK },
  megha: { body: 'woman', skin: '#a56f47', hair: ['tail'], top: 'white', sleeve: TANK },
  kavitha: { body: 'woman', skin: '#a8714a', hair: ['bob'], top: 'bright' },
  sameer: { body: 'man', skin: '#b5815a', hair: ['short'], top: 'white' },
} satisfies Record<string, Who>;
type Name = keyof typeof WHO;
const stand = (name: Name, x: number, z: number, yaw: number, move: Move, from = 0, more: Partial<Person> = {}): Person => ({ name, size: 1, bottom: 'ink', shoes: 'white', sleeve: TEE, leg: SHORTS, at: [x, -THICK, z], yaw, move, from, ...(WHO[name] as Who), ...more } as Person);

/** Standing, looking up: for faces. */
const still: Move = (t) => { const m = quiet(t); m.pose.bend = [0, 0, 0]; m.pose.look = [0.02, 0, 0]; return m; };
/** One arm up, the palm where the other one's is. */
const five = (side: 1 | -1): Move => (t) => { const m = still(t); m.pose.lean = [0.05, 0, 0]; m.pose.look = [-0.14, 0, 0]; m.pose.hands = side > 0 ? [[0.225, 0.84, 0.05], [-0.1, 1.72, 0.36]] : [[0.1, 1.72, 0.36], [-0.225, 0.84, 0.05]]; m.pose.elbows = [[0.7, -1, -0.1], [-0.7, -1, -0.1]]; return m; };
/** Both arms out, palms up: no idea. */
const shrug: Move = (t) => { const m = still(t); m.pose.look = [-0.06, 0, 0.12]; m.pose.hands = [[0.44, 1.2, 0.2], [-0.44, 1.2, 0.2]]; m.pose.elbows = [[0.5, -1, -0.4], [-0.5, -1, -0.4]]; return m; };

const at = (y: number): [number, number, number] => [0, y - THICK, 0];
const group = (wide: number, y = 0.92, side = 0.35, high = 0.24): View => ({ side, high, far: 16, at: at(y), wide });
export const PICTURES: Record<string, { cast: Person[]; view: View; size: [number, number] }> = {
  hello: { size: [360, 320], view: group(0.15, 1.08), cast: [stand('arjun', -0.82, -0.1, 0.42, wave, 0.1), stand('priya', -0.1, 0.2, 0.3, curl, 0.6), stand('vikram', 0.68, -0.3, 0.1, press, 1.05)] },
  ready: { size: [360, 320], view: group(0.142, 0.98, 0.1), cast: [stand('karthik', -0.43, 0, 1.45, five(1)), stand('divya', 0.33, 0, -1.45, five(-1))] },
  help: { size: [360, 320], view: group(0.142, 0.98), cast: [stand('divya', -0.35, 0.05, 0.55, coach, 5), stand('tara', 0.5, -0.05, -0.05, wave, 0.12)] },
  away: { size: [360, 320], view: group(0.142, 0.98), cast: [stand('karthik', 0, 0, 0.45, quiet, 1, { top: 'white', hair: ['short'], away: { at: [0, -THICK, 0], yaw: 0.45, days: 16, edge: [0, 0, 0], land: [0, 0, 0] } })] },
  lost: { size: [360, 320], view: group(0.142, 0.98), cast: [stand('tara', 0, 0, 0.3, shrug)] },
};
const face = (view: Partial<View> = {}): View => ({ side: 0.32, high: 0.06, far: 14, at: [0, 1.555 - THICK, 0], wide: 0.043, ...view });

declare global { interface Window { shoot: (look: string, what: string) => Promise<void> } }
window.shoot = async (id, what) => {
  const look = LOOKS.find((l) => l.id === id) ?? LOOKS[0], canvas = document.querySelector('canvas') as HTMLCanvasElement, screen = new Image();
  screen.src = `/assets/screens/${look.id}/owner.avif`;
  await screen.decode();
  const base = { canvas, people: await openPeople('/assets/gym/people.bin'), screen, colours: gymColours(look), calm: true, sharp: 4 };
  if (what === 'wide' || what === 'tall') { const g = await openGym(base); g.view(VIEWS[what]); g.draw(0); return; }
  const picture = PICTURES[what];
  const g = await openGym({ ...base, bare: true, cast: picture ? picture.cast : [stand(what as Name, 0, 0, 0, still, 0, what === 'karthik' ? { top: 'white' } : {})] });
  g.view(picture ? picture.view : face({ side: ['meera', 'gautam', 'ishita', 'sameer', 'kavitha'].includes(what) ? -0.32 : 0.32 }));
  g.draw(0);
};
