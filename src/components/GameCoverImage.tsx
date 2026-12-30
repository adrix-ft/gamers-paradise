import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { getGameCoverUrl } from '../utils/image';
import { stripPlatformSuffix } from '../utils/sheetAvailability';

const COVER_CACHE_STORAGE_KEY = 'trust_vault_cover_cache_v1';
const coverCache: Record<string, string> = (() => {
  try {
    const saved = localStorage.getItem(COVER_CACHE_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return {};
})();

const inFlightLookups: Record<string, Promise<string | null> | undefined> = {};

function saveCache() {
  try {
    localStorage.setItem(COVER_CACHE_STORAGE_KEY, JSON.stringify(coverCache));
  } catch {}
}

function cleanQueryTitle(title: string): string {
  return stripPlatformSuffix(title)
    .replace(/\b(standard|deluxe|ultimate|complete|goty|digital|crossgen|cross gen|trilogy|edition|upgrade|remake|remastered)\b/gi, ' ')
    .replace(/\+.*$/, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function resolveDynamicCover(title: string): Promise<string | null> {
  const cacheKey = title.toLowerCase().trim();
  if (coverCache[cacheKey]) return coverCache[cacheKey];
  if (inFlightLookups[cacheKey]) return inFlightLookups[cacheKey]!;

  inFlightLookups[cacheKey] = (async () => {
    try {
      const q = cleanQueryTitle(title) || title;
      const res = await apiFetch(`/api/games/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) return null;
      const data = await res.json();
      const first = data?.games?.[0];
      if (!first) return null;
      const url = first.library_image_url || first.header_image_url || first.cover_image_url;
      if (url) {
        coverCache[cacheKey] = url;
        saveCache();
        return url;
      }
      return null;
    } catch {
      return null;
    } finally {
      delete inFlightLookups[cacheKey];
    }
  })();

  return inFlightLookups[cacheKey]!;
}

interface GameCoverImageProps {
  title: string;
  customCoverUrl?: string;
  alt?: string;
  className?: string;
  preferHorizontal?: boolean;
  priority?: boolean;
}

export default function GameCoverImage({
  title,
  customCoverUrl,
  alt,
  className = 'w-full h-full object-cover',
  preferHorizontal = false,
  priority = false,
}: GameCoverImageProps) {
  const cacheKey = title.toLowerCase().trim();
  const initialSrc = customCoverUrl || coverCache[cacheKey] || getGameCoverUrl(title);
  const [src, setSrc] = useState<string>(initialSrc);
  const [attemptedDynamic, setAttemptedDynamic] = useState<boolean>(Boolean(customCoverUrl));
  const [loaded, setLoaded] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    const nextSrc = customCoverUrl || coverCache[cacheKey] || getGameCoverUrl(title);
    setSrc(nextSrc);
    setAttemptedDynamic(Boolean(customCoverUrl));
    setLoaded(false);
    setFailed(false);
  }, [title, customCoverUrl, cacheKey]);

  const handleError = async () => {
    if (!attemptedDynamic) {
      setAttemptedDynamic(true);
      const dynamicUrl = await resolveDynamicCover(title);
      if (dynamicUrl) {
        const finalUrl = preferHorizontal
          ? dynamicUrl.replace(/library_600x900(_2x)?\.jpg/, 'header.jpg')
          : dynamicUrl;
        setSrc(finalUrl);
        return;
      }
    }
    // If Steam library_600x900_2x.jpg fails on some older games, fall back to header.jpg
    if (src.includes('library_600x900')) {
      setSrc(src.replace(/library_600x900(_2x)?\.jpg/, 'header.jpg'));
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div className="w-full h-full cover-pixel-loader flex flex-col items-center justify-center p-3 text-center gap-2">
        <div className="grid grid-cols-2 gap-1">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/30" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/15" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/15" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/30" />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4B5563] line-clamp-2">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 cover-pixel-loader flex items-center justify-center"
        >
          <div className="grid grid-cols-2 gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/45 pixel-dot-1" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/45 pixel-dot-2" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/45 pixel-dot-4" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0B2D5B]/45 pixel-dot-3" />
          </div>
        </div>
      )}
      <img
        src={src}
        alt={alt || title}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
