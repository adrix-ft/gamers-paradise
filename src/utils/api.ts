export const PRIMARY_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://gamers-paradise-umzl.onrender.com';

export const FALLBACK_API_BASE_URL = 'https://gamers-paradise-umzl.onrender.com';

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  try {
    const res = await fetch(`${PRIMARY_API_BASE_URL}${normalizedPath}`, init);
    if (res.ok || PRIMARY_API_BASE_URL === FALLBACK_API_BASE_URL) {
      return res;
    }
    // If local backend returned 5xx/404, try Render fallback for GET requests
    if (!init?.method || init.method.toUpperCase() === 'GET') {
      return await fetch(`${FALLBACK_API_BASE_URL}${normalizedPath}`, init);
    }
    return res;
  } catch (err) {
    if (PRIMARY_API_BASE_URL !== FALLBACK_API_BASE_URL) {
      return await fetch(`${FALLBACK_API_BASE_URL}${normalizedPath}`, init);
    }
    throw err;
  }
}
