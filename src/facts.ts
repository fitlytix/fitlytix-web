// Facts that appear on more than one page. Change them here and run `npm run build`.

export const ORIGIN = 'https://fitlytix.in';
export const EMAIL = 'support@fitlytix.in';

const wa = (text: string): string => `https://wa.me/917448474828?text=${encodeURIComponent(text).replace(/'/g, '%27')}`;
export const WHATSAPP_SALES = wa("Hi Fitlytix! I'd like to know more about Fitlytix for my gym.\n\nGym name: \nCity: \nNumber of trainers: ");
export const WHATSAPP_HELP = wa('Hi Fitlytix! I need help with my account.\n\nGym name: \nEmail on my account: ');
/** Lets a trainer or member pass Fitlytix on to whoever runs their gym. No number: they pick the chat. */
export const TELL_MY_GYM = `https://wa.me/?text=${encodeURIComponent('Our gym could use this. It keeps every session, plan and member record in one app, and the first 3 months are free: https://fitlytix.in/')}`;

export const COMPANY = {
  name: 'FITLYTIX LABS LLP',
  street: 'No. 27C, Valaja Pallivasal Street',
  city: 'Villupuram',
  state: 'Tamil Nadu',
  postcode: '605602',
};

export interface Plan {
  id: 'studio' | 'gym' | 'multi';
  name: string;
  who: string;
  price: string;
  per: string;
  accounts: string;
  /** Which answer the demo form starts on. */
  preset: 'small' | 'gym' | 'multi';
  extras: string[];
}

// Prices are before GST.
export const PLANS: Plan[] = [
  {
    id: 'studio', name: 'Studio', who: 'You coach alone, or there are two of you.', price: '₹999', per: 'a month', accounts: 'Up to 2 trainers', preset: 'small',
    extras: ['Booking and attendance', 'Workouts and meal plans', 'Progress charts for everyone', 'Answers by email and WhatsApp'],
  },
  {
    id: 'gym', name: 'Gym', who: 'You have a team, and you want to know how it’s going.', price: '₹2,499', per: 'a month', accounts: 'Up to 10 trainers', preset: 'gym',
    extras: ['All of Studio', 'Your whole gym on one screen', 'Let trainers in, and end their access', 'Move members to another trainer', 'Attendance, and how trainers rank', 'Setup, and a session for your team', 'Priority help on WhatsApp'],
  },
  {
    id: 'multi', name: 'Multi site', who: 'One name, several places.', price: '₹1,999', per: 'a month for each location', accounts: 'Any number of trainers', preset: 'multi',
    extras: ['All of Gym', 'Switch locations with one sign-in', 'Each location set up with you', 'Your own contact at Fitlytix'],
  },
];

/** The public Supabase address and key, as the app and the old site use them. Row level security guards every table. */
export const SUPABASE_URL = 'https://fsbnfvjqndcevygqhxkt.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzYm5mdmpxbmRjZXZ5Z3FoeGt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxMTM3NTMsImV4cCI6MjA5MjY4OTc1M30.5GkQPCbaaD5SGBDmWjsp1bLQ8gZHnJ0Ez2xJN0neOgg';

/** Same as Supabase, Authentication, Providers, Email. */
export const MIN_PASSWORD = 8;

/**
 * Where to get the app. Empty until it is in the stores: fill these in and the buttons appear on Sign in, For members and after
 * somebody sets a password.
 */
export const STORES: { android: string; iphone: string } = { android: '', iphone: '' };
