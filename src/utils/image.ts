export const STORE_WHATSAPP_NUMBER = '919038146775';
export const STORE_WHATSAPP_DISPLAY = '+91-9038146775';
export const STORE_INSTAGRAM_HANDLE = 'gamersparadise.in';
export const STORE_INSTAGRAM_URL = 'https://www.instagram.com/gamersparadise.in/';
export const STORE_COMMUNITY_URL = 'https://chat.whatsapp.com/JOXeMVwBrxWJpICVgOx1Xw';
export const LIVE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1sV6pvKggzLc5IZWYsIvSv8N40DWWdhKj-PiPlgMDx40/edit?gid=0#gid=0';
export const LIVE_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1sV6pvKggzLc5IZWYsIvSv8N40DWWdhKj-PiPlgMDx40/export?format=csv&gid=0';

export const FALLBACK_COVER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B2D5B"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#g)"/>
    <g transform="translate(210, 230) scale(1.5)">
      <path d="M46 44 A14 14 0 0 1 74 44" stroke="#13B5D8" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M31 42 C24 42 19 48 17 58 L13 81 C11.5 90 18 96 25 94 C30 92.5 34 87 37 81 L43 72 H77 L83 81 C86 87 90 92.5 95 94 C102 96 108.5 90 107 81 L103 58 C101 48 96 42 89 42 Z" fill="#111827" stroke="#FCFBF6" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="M45 42 H75 L73 54 C72.5 56 70.5 57.5 68 57.5 H52 C49.5 57.5 47.5 56 47 54 Z" fill="#1F2937" stroke="#FCFBF6" stroke-width="3"/>
      <path d="M58 53 Q57.5 38 61 25 L64 25 Q62 38 62.5 53 Z" fill="#FCFBF6"/>
      <path d="M62 25 C55 19 47 20 42 24 C48 23 54 24 59 27 Z" fill="#FCFBF6"/>
      <path d="M62 25 C55 16 49 14 45 15 C51 17 56 20 60 25 Z" fill="#FCFBF6"/>
      <path d="M62 25 C61 16 57 12 53 10 C58 13 61 18 63 24 Z" fill="#FCFBF6"/>
      <path d="M62 25 C67 17 73 15 78 17 C72 18 67 21 64 25 Z" fill="#FCFBF6"/>
      <path d="M62 25 C69 21 76 23 80 28 C74 25 68 25 63 27 Z" fill="#FCFBF6"/>
      <path d="M31 51 V63 M25 57 H37" stroke="#FCFBF6" stroke-width="4.2" stroke-linecap="round"/>
      <circle cx="46" cy="71" r="6" fill="#1F2937" stroke="#FCFBF6" stroke-width="3.6"/>
      <circle cx="74" cy="71" r="6" fill="#1F2937" stroke="#FCFBF6" stroke-width="3.6"/>
      <circle cx="89" cy="50" r="2.7" fill="#FCFBF6"/>
      <circle cx="95" cy="56" r="2.7" fill="#FCFBF6"/>
      <circle cx="89" cy="62" r="2.7" fill="#FCFBF6"/>
      <circle cx="83" cy="56" r="2.7" fill="#FCFBF6"/>
    </g>
    <text x="300" y="455" text-anchor="middle" fill="#FCFBF6" font-family="sans-serif" font-size="28" font-weight="900" letter-spacing="4">GAMERS PARADISE</text>
    <text x="300" y="492" text-anchor="middle" fill="#13B5D8" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="4">PLAYSTATION GAMES</text>
  </svg>`
)}`;

export function getGameCoverUrl(title: string): string {
  const filename = title
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, "") // remove accents (e.g. ö -> o)
    .replace(/[^a-z0-9\s-]/g, "") // remove special characters like '
    .trim()
    .replace(/\s+/g, "-");
  
  return `/assets/images/${filename}.jpg`;
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
