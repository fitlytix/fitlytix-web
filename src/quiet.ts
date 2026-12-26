// The two members of the little gym who have stopped coming, the same two as in the app's photos, and the message the app writes to them.
export const ALL = 28;
export const QUIET = [{ name: 'Rahul', days: 16 }, { name: 'Swathi', days: 12 }];
/** Word for word what the app puts in WhatsApp. */
export const message = ({ name, days }: { name: string; days: number }): string =>
  `Hi ${name}, we haven't seen you in the last ${days} days and just wanted to check in on you! 💪 Hope everything's good, let us know when you're ready to get back on track.`;
