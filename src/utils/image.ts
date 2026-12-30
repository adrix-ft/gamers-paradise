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
    <rect width="600" height="800" fill="#E9E6DC"/>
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
