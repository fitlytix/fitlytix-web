// Getting the gym ready is half a second of work for a slow phone. Nobody should feel that, so it stops for breath every few
// milliseconds, and taps, scrolling and everything else go first.
const line = new MessageChannel(), waiting: (() => void)[] = [];
line.port1.onmessage = (): void => waiting.shift()?.();

/** Lets everything else go first. Sooner back than a timer, which takes 4 milliseconds or more. */
export const pause = (): Promise<void> => new Promise((go) => { waiting.push(go); line.port2.postMessage(0); });

let since = 0;
/** A pause, if the last one is a while ago. For the inside of a long loop. */
export const breathe = async (): Promise<void> => { if (performance.now() - since < 6) return; await pause(); since = performance.now(); };
