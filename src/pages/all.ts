import type { Page } from '../layout.ts';
import { accountDeleted, confirmDeletion, deleteAccount, expired, forgot, lost, signIn, welcome } from './account.ts';
import { demo } from './demo.ts';
import { faq } from './faq.ts';
import { features } from './features.ts';
import { gyms } from './gyms.ts';
import { home } from './home.ts';
import { privacy, terms } from './legal.ts';
import { members } from './members.ts';
import { pricing } from './pricing.ts';
import { support } from './support.ts';
import { trainers } from './trainers.ts';

export const PAGES: Page[] = [
  home, gyms, trainers, members, features, pricing, demo, faq, support, signIn, privacy, terms, deleteAccount,
  welcome, forgot, expired, confirmDeletion, accountDeleted, lost,
];
