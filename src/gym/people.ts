// Made by tools/people.ts. Not written by hand.
// Points and corners in assets/gym/people.bin. For each part: where its corners begin, how many there are, and its first point.
export const POINTS = 10132, CORNERS = 60750;
export const PARTS = {
  man: [0, 21744, 0],
  woman: [21744, 20352, 3620],
  short: [42096, 2916, 7013],
  bun: [45012, 3156, 7501],
  tail: [48168, 3798, 8029],
  bob: [51966, 3816, 8665],
  turban: [55782, 3684, 9303],
  beard: [59466, 1284, 9919],
} as const;
export type Part = keyof typeof PARTS;
