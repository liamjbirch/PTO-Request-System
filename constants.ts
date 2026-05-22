
import { PTOType } from './types';

export const ALLOWED_DOMAIN = 'codestacksystems.com';

export const ADMIN_EMAILS = [
  'liam@codestacksystems.com',
  'ruben@codestacksystems.com',
  'james@codestacksystems.com'
];

export const ANNUAL_LIMITS = {
  [PTOType.VACATION]: 11,
  [PTOType.PERSONAL]: 6,
  [PTOType.SICK]: 4
};

export const UI_COLORS = {
  [PTOType.VACATION]: 'bg-lightblue text-darkcyan border-lightblue/50',
  [PTOType.PERSONAL]: 'bg-mint text-darkcyan border-mint/50',
  [PTOType.SICK]: 'bg-rose-100 text-rose-700 border-rose-200'
};
