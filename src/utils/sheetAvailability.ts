import { LIVE_SHEET_CSV_URL } from './image';
import { apiFetch } from './api';

export type AccessCategory = 'PS5 Primary' | 'PS5 Secondary' | 'PS4 Primary' | 'PS4 Secondary';

export interface SheetSlot {
  copyName: string;
  accessCategory: AccessCategory;
  rawAccess: string;
  available: boolean;
  nextAvailable: string;
  pricePerMonth: number | null;
}

export interface AccessSummary {
  available: boolean;
  price: number | null;
  nextAvailable: string;
  totalCopies: number;
  availableCopies: number;
}

export interface SheetGameAvailability {
  title: string;
  normalizedKey: string;
  slots: SheetSlot[];
  hasPS5: boolean;
  hasPS4: boolean;
  ps5Primary: AccessSummary | null;
  ps5Secondary: AccessSummary | null;
  ps4Primary: AccessSummary | null;
  ps4Secondary: AccessSummary | null;
  lowestMonthlyPrice: number | null;
  anyAvailable: boolean;
}

export interface PsPlusTierPricing {
  storePrice3m: number;
  storePrice12m: number;
  ps5Primary3m: number;
  ps5Primary12m: number;
  ps5Secondary3m: number;
  ps5Secondary12m: number;
  ps4Primary3m: number;
  ps4Primary12m: number;
}

export interface PsPlusSheetData {
  extra: PsPlusTierPricing;
  deluxe: PsPlusTierPricing;
}

export interface ParsedSheetData {
  games: SheetGameAvailability[];
  gamesByKey: Record<string, SheetGameAvailability>;
  psPlus: PsPlusSheetData;
}

export const DEFAULT_PS_PLUS_DATA: PsPlusSheetData = {
  extra: {
    storePrice3m: 2599,
    storePrice12m: 8709,
    ps5Primary3m: 1800,
    ps5Primary12m: 5499,
    ps5Secondary3m: 1500,
    ps5Secondary12m: 4499,
    ps4Primary3m: 1100,
    ps4Primary12m: 2499,
  },
  deluxe: {
    storePrice3m: 2989,
    storePrice12m: 9879,
    ps5Primary3m: 1999,
    ps5Primary12m: 5999,
    ps5Secondary3m: 1700,
    ps5Secondary12m: 4999,
    ps4Primary3m: 1200,
    ps4Primary12m: 2999,
  },
};

export function stripPlatformSuffix(title: string): string {
  return title
    .replace(/\b(ps5|ps4|ps\s*5|ps\s*4|pc|steam)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeGameKey(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’™®©]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeFuzzyGameKey(title: string): string {
  return stripPlatformSuffix(title)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’™®©]/g, '')
    .replace(/\+.*$/g, ' ')
    .replace(
      /\b(standard|deluxe|ultimate|complete|goty|game of the year|directors? cut|definitive|remastered|remake|digital|crossgen|cross gen|trilogy|edition|upgrade|from the ashes|claws of awaji)\b/gi,
      ' '
    )
    .replace(/\bvi\b/g, '6')
    .replace(/\biv\b/g, '4')
    .replace(/\biii\b/g, '3')
    .replace(/\bii\b/g, '2')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanSheetTitle(rawTitle: string): string {
  // Strip copy suffix like " (a)", " (b)", " (s)" at the end of a game name
  return rawTitle
    .replace(/\s*\([a-z0-9]{1,2}\)\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    const next = csv[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function classifyAccess(raw: string): AccessCategory | null {
  const clean = raw.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const isPS5 = clean.includes('ps 5') || clean.includes('ps5');
  const isPS4 = clean.includes('ps 4') || clean.includes('ps4');
  const isSecondary = clean.includes('non-primary') || clean.includes('non primary') || clean.includes('secondary');
  const isPrimary = !isSecondary && clean.includes('primary');

  if (isPS5 && isPrimary) return 'PS5 Primary';
  if (isPS5 && isSecondary) return 'PS5 Secondary';
  if (isPS4 && isPrimary) return 'PS4 Primary';
  if (isPS4 && isSecondary) return 'PS4 Secondary';
  return null;
}

function parsePriceNumber(val?: string): number | null {
  if (!val) return null;
  const cleaned = val.replace(/,/g, '').replace(/[^0-9]/g, '');
  if (!cleaned) return null;
  const num = parseInt(cleaned, 10);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function buildAccessSummary(slots: SheetSlot[], category: AccessCategory): AccessSummary | null {
  const matching = slots.filter(s => s.accessCategory === category);
  if (matching.length === 0) return null;

  const availableSlots = matching.filter(s => s.available);
  const prices = (availableSlots.length > 0 ? availableSlots : matching)
    .map(s => s.pricePerMonth)
    .filter((p): p is number => p !== null);

  const bestPrice = prices.length > 0 ? Math.min(...prices) : null;
  const nextDates = matching
    .filter(s => !s.available && s.nextAvailable && !/not\s*available/i.test(s.nextAvailable) && s.nextAvailable.toLowerCase() !== 'xx')
    .map(s => s.nextAvailable);

  return {
    available: availableSlots.length > 0,
    price: bestPrice,
    nextAvailable: availableSlots.length > 0 ? 'Immediately' : (nextDates[0] || 'Check on WhatsApp'),
    totalCopies: matching.length,
    availableCopies: availableSlots.length,
  };
}

export function parseGoogleSheetCsv(csv: string): ParsedSheetData {
  const rows = parseCsvRows(csv);
  const groupedSlots: Record<string, { title: string; slots: SheetSlot[] }> = {};
  let currentCopyName = '';

  const psPlus: PsPlusSheetData = {
    extra: { ...DEFAULT_PS_PLUS_DATA.extra },
    deluxe: { ...DEFAULT_PS_PLUS_DATA.deluxe },
  };
  let activePsPlusSection: 'deluxe' | 'extra' | null = null;

  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // 1. Parse Left-Side Game Availability Table (Cols 0..4)
    const rawGame = (row[0] || '').trim();
    const rawAccess = (row[1] || '').trim();
    const rawAvail = (row[2] || '').trim();
    const rawNext = (row[3] || '').trim();
    const rawPrice = (row[4] || '').trim();

    if (rawGame) {
      currentCopyName = rawGame;
    }

    const accessCategory = classifyAccess(rawAccess);
    if (currentCopyName && accessCategory) {
      const cleanTitle = cleanSheetTitle(currentCopyName);
      const key = normalizeGameKey(cleanTitle);
      if (key) {
        if (!groupedSlots[key]) {
          groupedSlots[key] = { title: cleanTitle, slots: [] };
        }
        groupedSlots[key].slots.push({
          copyName: currentCopyName,
          accessCategory,
          rawAccess,
          available: rawAvail.toLowerCase() === 'available',
          nextAvailable: rawNext || (rawAvail.toLowerCase() === 'available' ? 'Immediately' : 'Not available'),
          pricePerMonth: parsePriceNumber(rawPrice),
        });
      }
    }

    // 2. Parse Right-Side PS Plus Table (Cols 6..8)
    const colLabel = (row[6] || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const val12m = parsePriceNumber(row[7]);
    const val3m = parsePriceNumber(row[8]);

    if (colLabel.includes('ps + deluxe') || colLabel.includes('ps+ deluxe') || colLabel.includes('ps plus deluxe')) {
      activePsPlusSection = 'deluxe';
    } else if (colLabel.includes('ps + extra') || colLabel.includes('ps+ extra') || colLabel.includes('ps plus extra')) {
      activePsPlusSection = 'extra';
    } else if (activePsPlusSection) {
      if (colLabel.includes('store price')) {
        if (val12m) psPlus[activePsPlusSection].storePrice12m = val12m;
        if (val3m) psPlus[activePsPlusSection].storePrice3m = val3m;
      } else if (colLabel.includes('ps5 primary') || colLabel.includes('ps 5 primary')) {
        if (val12m) psPlus[activePsPlusSection].ps5Primary12m = val12m;
        if (val3m) psPlus[activePsPlusSection].ps5Primary3m = val3m;
      } else if (colLabel.includes('ps5 secondary') || colLabel.includes('ps 5 secondary')) {
        if (val12m) psPlus[activePsPlusSection].ps5Secondary12m = val12m;
        if (val3m) psPlus[activePsPlusSection].ps5Secondary3m = val3m;
      } else if (colLabel.includes('ps 4 primary') || colLabel.includes('ps4 primary')) {
        if (val12m) psPlus[activePsPlusSection].ps4Primary12m = val12m;
        if (val3m) psPlus[activePsPlusSection].ps4Primary3m = val3m;
      } else if (colLabel === 'primary' || colLabel.includes('fortnite')) {
        activePsPlusSection = null;
      }
    }
  }

  const games: SheetGameAvailability[] = [];
  const gamesByKey: Record<string, SheetGameAvailability> = {};

  for (const [key, group] of Object.entries(groupedSlots)) {
    const ps5Primary = buildAccessSummary(group.slots, 'PS5 Primary');
    const ps5Secondary = buildAccessSummary(group.slots, 'PS5 Secondary');
    const ps4Primary = buildAccessSummary(group.slots, 'PS4 Primary');
    const ps4Secondary = buildAccessSummary(group.slots, 'PS4 Secondary');

    const allPrices = [ps5Primary?.price, ps5Secondary?.price, ps4Primary?.price, ps4Secondary?.price].filter(
      (p): p is number => p !== null && p !== undefined
    );

    const entry: SheetGameAvailability = {
      title: group.title,
      normalizedKey: key,
      slots: group.slots,
      hasPS5: Boolean(ps5Primary || ps5Secondary),
      hasPS4: Boolean(ps4Primary || ps4Secondary),
      ps5Primary,
      ps5Secondary,
      ps4Primary,
      ps4Secondary,
      lowestMonthlyPrice: allPrices.length > 0 ? Math.min(...allPrices) : null,
      anyAvailable: Boolean(
        ps5Primary?.available || ps5Secondary?.available || ps4Primary?.available || ps4Secondary?.available
      ),
    };
    games.push(entry);
    gamesByKey[key] = entry;
  }

  return { games, gamesByKey, psPlus };
}

export function findSheetAvailability(
  title: string,
  gamesByKey: Record<string, SheetGameAvailability>
): SheetGameAvailability | undefined {
  const key = normalizeGameKey(title);
  if (gamesByKey[key]) return gamesByKey[key];

  const withoutPlatform = normalizeGameKey(stripPlatformSuffix(title));
  if (withoutPlatform && gamesByKey[withoutPlatform]) return gamesByKey[withoutPlatform];

  const fuzzy = normalizeFuzzyGameKey(title);
  if (fuzzy && gamesByKey[fuzzy]) return gamesByKey[fuzzy];

  const matchingEntry = Object.values(gamesByKey).find(
    g => normalizeFuzzyGameKey(g.title) === fuzzy
  );
  if (matchingEntry) return matchingEntry;

  return undefined;
}

export async function fetchLiveSheetCsv(_apiBaseUrl: string, forceRefresh = false): Promise<{ csv: string; updatedAt: string }> {
  // 1. Try backend proxy first (with automatic fallback to Render if local backend is off)
  try {
    const res = await apiFetch(`/api/sheet-availability${forceRefresh ? '?refresh=true' : ''}`);
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.csv === 'string' && data.csv.length > 50) {
        return { csv: data.csv, updatedAt: data.updatedAt || new Date().toISOString() };
      }
    }
  } catch {
    // Fallback to direct CSV fetch
  }

  // 2. Direct Google Sheet CSV fallback
  const directRes = await fetch(LIVE_SHEET_CSV_URL);
  if (!directRes.ok) {
    throw new Error('Could not load real-time sheet availability');
  }
  const csv = await directRes.text();
  return { csv, updatedAt: new Date().toISOString() };
}
