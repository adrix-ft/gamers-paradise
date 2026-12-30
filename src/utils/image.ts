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
      <pattern id="px" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="#EFECE3"/>
        <rect x="2" y="2" width="18" height="18" rx="3" fill="#E6E1D5"/>
      </pattern>
    </defs>
    <rect width="600" height="800" fill="url(#px)"/>
    <g fill="#0B2D5B" opacity="0.22">
      <rect x="252" y="352" width="28" height="28" rx="4"/>
      <rect x="286" y="352" width="28" height="28" rx="4"/>
      <rect x="320" y="352" width="28" height="28" rx="4"/>
      <rect x="252" y="386" width="28" height="28" rx="4"/>
      <rect x="286" y="386" width="28" height="28" rx="4"/>
      <rect x="320" y="386" width="28" height="28" rx="4"/>
      <rect x="252" y="420" width="28" height="28" rx="4"/>
      <rect x="286" y="420" width="28" height="28" rx="4"/>
      <rect x="320" y="420" width="28" height="28" rx="4"/>
    </g>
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
