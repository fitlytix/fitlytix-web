export interface Colours { back: number[]; accent: number[]; rim: number[]; shade: number[]; pale: number }
export interface Touched { key: string; side: 1 | -1; name: string }
export interface Player {
  /** Lights a group and flies to it, or null to step back. side: which of the two a finger was on. stay: light it and stay. */
  pick(key: string | null, side?: 1 | -1 | null, stay?: boolean): void;
  /** 0 the outer muscles, 1 the ones under them, 2 the deepest. */
  show(layer: number): void;
  /** Front to back, and back again. */
  turn(): void;
  hello(): void;
  colours(now: Colours): void;
  stop(): void;
}
export interface Start {
  box: HTMLElement;
  colours: Colours;
  covered: { top: number; bottom: number };
  label: string;
  inPage?: boolean;
  say(name: 'ready' | 'tap' | 'fail', data?: Touched | null | string): void;
}
/** points: the body as bytes, or as base64 the way the app keeps it. relief: the address of the picture of the fibres. */
export function openBody(parts: { meta: unknown; points: Uint8Array | string; relief: string }, rest: Start): Promise<Player>;
