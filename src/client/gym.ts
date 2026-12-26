// The little gym in 3D. The page shows a picture of it first, and src/client/home.ts asks for this file once the page has settled.
import { breathe, pause } from '../gym/breathe.ts';
import { gymColours } from '../gym/colours.ts';
import { openPeople } from '../gym/open.ts';
import { VIEWS, openGym, type Gym, type Tag } from '../gym/player.ts';
import type { Look } from '../looks.ts';
import { calm } from './dom.ts';

/** What the big phone in the middle shows. */
const screen = async ({ id }: Look): Promise<HTMLImageElement> => { const i = new Image(); i.src = `/assets/screens/${id}/owner-540.avif`; await i.decode(); return i; };

export interface Wanted { canvas: HTMLCanvasElement; people: string; look: Look; placed: (tags: Tag[]) => void; arrived: (name: string) => void; lost: () => void }
export interface LiveGym extends Gym {
  /** Fetches what a look needs, and hands back what to do once the page changes. */
  wear: (look: Look) => Promise<() => void>;
}

/** Null when this phone or computer can't draw it fast enough. Then the picture stays, which is no loss to anybody. */
export async function start({ canvas, people, look, placed, arrived, lost }: Wanted): Promise<LiveGym | null> {
  const [bytes, picture] = await Promise.all([openPeople(people), screen(look)]);
  let gone = false;
  const gym = await openGym({ canvas, people: bytes, screen: picture, colours: gymColours(look), calm: calm(), strict: true, placed, arrived, lost: () => { gone = true; lost(); } });
  // The still picture changes its shape at the same width.
  const wide = matchMedia('(min-width: 900px)'), frame = (): void => gym.view(wide.matches ? VIEWS.wide : VIEWS.tall);
  wide.addEventListener('change', frame);
  frame();

  // As fine as it can be drawn sixty times a second, or a step below that. Any coarser and the picture looks better, so then that
  // stays. The page stays free while the graphics card is at it.
  const gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
  const cost = async (): Promise<number> => {
    await breathe();
    const from = performance.now();
    gym.draw();
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) as WebGLSync;
    gl.flush();
    while (gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED) await pause();
    gl.deleteSync(done);
    return performance.now() - from;
  };
  /** One quick drawing is proof enough. A slow one may have had to wait for something else on the page, so it gets three more tries. */
  const quick = async (dots: number): Promise<boolean> => { gym.sharpen(dots); for (let i = 0; i < 4; i++) if (await cost() <= 11) return true; return false; };
  const able = async (): Promise<boolean> => await quick(Math.min(2, devicePixelRatio)) || quick(Math.max(1, Math.min(1.5, devicePixelRatio * 0.72)));
  await cost(); // the first has everything to set up
  if (!await able()) {
    // Everything may have been busy just now, as it is when a browser has only just opened. One more chance, once that has passed.
    await new Promise((r) => { setTimeout(r, 5000); });
    if (!await able()) { gym.stop(); return null; }
  }
  if (gone) return null;
  return Object.assign(gym, { wear: async (to: Look) => { const next = await screen(to); return () => gym.look(gymColours(to), next); } });
}
