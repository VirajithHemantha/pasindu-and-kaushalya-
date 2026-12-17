// Single source of truth for every wedding detail shown on the invitation
// and used by the /admin link generator.

export const WEDDING = {
  groom: {
    name: 'Pasindu',
    father: 'Mr. Sirisoma Abeygunawardhana',
    mother: 'Mrs. Kumuduni Pradeepa',
    phone: '075 800 1346',
  },
  bride: {
    name: 'Kaushalya',
    father: 'Mr. Upali Wasantha Kumara',
    mother: 'Mrs. Chandrika Wijesekara',
    phone: '078 299 7343',
  },
  // Monday, 18 January 2027 (18 Jan 2026 was a Sunday; 2027 matches "Monday").
  dateISO: '2027-01-18T11:30:00+05:30',
  dayName: 'Monday',
  dateLong: 'January 18, 2027',
  dateShort: '18 . 01 . 2027',
  monthYear: 'January 2027',
  yearInWords: 'The Year Two Thousand Twenty Seven',
  startTime: '11:00 AM',
  endTime: '4:00 PM',
  poruwaTime: '11:30 AM',
  venue: {
    name: 'Dehara Reception Hall',
    city: 'Dompe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dehara+Reception+Hall+Dompe',
  },
} as const;

export const COUPLE_NAMES = `${WEDDING.groom.name} & ${WEDDING.bride.name}`;

// ---------- Guest name / prefix logic ----------

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

// Slug tokens used in the personalized URL, e.g. /mr-sanjaya, /sanjaya-and-family
const PREFIX_SLUG: Record<Exclude<Prefix, 'Family' | 'Dear'>, string> = {
  'Mr. & Mrs.': 'mr-and-mrs',
  'Mrs.': 'mrs',
  'Miss': 'miss',
  'Mr.': 'mr',
};
const FAMILY_SUFFIX = 'and-family';

const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/** "Mr. Sanjaya", "Sanjaya and Family", or just "Sanjaya" for Dear. Never includes "Dear". */
export function buildDisplayName(prefix: Prefix, guestName: string): string {
  const name = cleanName(guestName);
  if (!name) return '';
  switch (prefix) {
    case 'Family':
      return `${name} and Family`;
    case 'Dear':
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

const encodeWords = (name: string) =>
  cleanName(name)
    .toLowerCase()
    .split(' ')
    .map((w) => encodeURIComponent(w).replace(/\./g, '%2E'))
    .join('-');

/** URL path segment for a guest, safely encoded. */
export function buildGuestSlug(prefix: Prefix, guestName: string): string {
  const words = encodeWords(guestName);
  if (!words) return '';
  if (prefix === 'Family') return `${words}-${FAMILY_SUFFIX}`;
  if (prefix === 'Dear') return words;
  return `${PREFIX_SLUG[prefix]}-${words}`;
}

const titleCase = (s: string) =>
  s
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

/** Reverse of buildGuestSlug: turns "/mr-and-mrs-perera" back into "Mr. & Mrs. Perera". */
export function parseGuestSlug(slug: string): string {
  let raw: string;
  try {
    raw = decodeURIComponent(slug.replace(/^\/+|\/+$/g, ''));
  } catch {
    return '';
  }
  raw = raw.toLowerCase();
  if (!raw) return '';

  const toName = (part: string) => titleCase(part.replace(/-/g, ' '));

  if (raw.endsWith(`-${FAMILY_SUFFIX}`)) {
    const name = toName(raw.slice(0, -(FAMILY_SUFFIX.length + 1)));
    return name ? buildDisplayName('Family', name) : '';
  }
  for (const [prefix, token] of Object.entries(PREFIX_SLUG)) {
    if (raw.startsWith(`${token}-`)) {
      const name = toName(raw.slice(token.length + 1));
      return name ? buildDisplayName(prefix as Prefix, name) : '';
    }
  }
  return toName(raw);
}

/** Guest display name from the current page URL ("" when there is none). */
export function getGuestFromLocation(): string {
  if (typeof window === 'undefined') return '';
  const path = window.location.pathname;
  if (path === '/' || path.toLowerCase().startsWith('/admin')) return '';
  return parseGuestSlug(path);
}

export function buildInvitationMessage(displayName: string, link: string): string {
  return `Dear ${displayName} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groom.name} & ${WEDDING.bride.name}`;
}

// ---------- Google Sheets (Apps Script) ----------

export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyBjfKYNux305EgXTvZgcIvYLh-9Rphy-azLKhqb700ip2OBFsGL7xs6vLoIloGs_TX/exec';

/** Sends a row to the Apps Script web app. Throws if the URL is not configured. */
export async function submitToSheet(sheet: 'RSVP' | 'WISH', data: Record<string, string>) {
  if (!APPS_SCRIPT_URL) {
    throw new Error('VITE_GOOGLE_APPS_SCRIPT_URL is not configured.');
  }
  const body = new URLSearchParams({ sheet, ...data });
  // no-cors: Apps Script does not send CORS headers; the request still reaches the script.
  await fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body });
}
