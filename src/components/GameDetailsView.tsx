import { motion, AnimatePresence } from 'motion/react';
import { useStore, isGameAvailable } from '../context/StoreContext';
import { FALLBACK_COVER_SVG, buildWhatsAppOrderUrl, getGameCoverUrl } from '../utils/image';
import { formatRupeeAmount } from '../utils/offers';
import { parseGameGenres } from '../utils/genres';
import { normalizeGameKey, stripPlatformSuffix } from '../utils/sheetAvailability';
import {
  ArrowLeft,
  ShoppingCart,
  Clock,
  Check,
  Star,
  ShieldCheck,
  X,
  Info,
  MessageCircle,
  Play,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '../utils/api';
import GameCoverImage from './GameCoverImage';
import PlatformTags from './PlatformTags';
import { extractYouTubeVideoId } from './VideoModal';

const STEAM_DETAILS_CACHE_KEY = 'gp_steam_details_cache_v1';
interface CachedSteamDetails {
  screenshots: Array<{ thumb: string; full: string }>;
  summary: string;
  storePrice: string;
  headerImage: string;
  cachedAt: number;
}
const STEAM_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function readSteamDetailsCache(): Record<string, CachedSteamDetails> {
  try {
    const raw = localStorage.getItem(STEAM_DETAILS_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSteamDetailsCache(key: string, value: CachedSteamDetails) {
  try {
    const cache = readSteamDetailsCache();
    cache[key] = value;
    // Keep cache bounded to 60 most recent games so localStorage stays small
    const entries = Object.entries(cache);
    if (entries.length > 60) {
      entries.sort((a, b) => (b[1].cachedAt || 0) - (a[1].cachedAt || 0));
      const trimmed = Object.fromEntries(entries.slice(0, 60));
      localStorage.setItem(STEAM_DETAILS_CACHE_KEY, JSON.stringify(trimmed));
    } else {
      localStorage.setItem(STEAM_DETAILS_CACHE_KEY, JSON.stringify(cache));
    }
  } catch {}
}

interface GameDetailsViewProps {
  gameTitle: string;
}

export default function GameDetailsView({ gameTitle }: GameDetailsViewProps) {
  const {
    catalog,
    addToCart,
    cart,
    setSelectedCategory,
    catalogLoaded,
    setPlayingTrailerUrl,
  } = useStore();

  const game = useMemo(() => {
    const cleanReqKey = normalizeGameKey(stripPlatformSuffix(gameTitle));
    return (
      catalog.find((g) => g.title === gameTitle) ||
      catalog.find((g) => normalizeGameKey(g.title) === cleanReqKey)
    );
  }, [catalog, gameTitle]);

  const parseNum = (val?: string) => parseInt((val || '').replace(/[^0-9]/g, ''), 10) || 0;

  const consolePricing = useMemo(() => {
    const variants = game?.variants || [];
    const findExact = (label: string) => {
      const target = label.toLowerCase();
      return parseNum(variants.find((v) => v.name.trim().toLowerCase() === target)?.price);
    };
    const ps5Primary = findExact('PS5 Primary');
    const ps5Secondary = findExact('PS5 Secondary');
    const ps4Primary = findExact('PS4 Primary');
    const ps4Secondary = findExact('PS4 Secondary');
    const hasConsoleSpecific =
      ps5Primary > 0 || ps5Secondary > 0 || ps4Primary > 0 || ps4Secondary > 0;

    if (hasConsoleSpecific) {
      return {
        hasConsoleSpecific: true,
        PS5: {
          primary: ps5Primary,
          primary2m: findExact('PS5 Primary 2M'),
          primary3m: findExact('PS5 Primary 3M'),
          secondary: ps5Secondary,
          secondary2m: findExact('PS5 Secondary 2M'),
          secondary3m: findExact('PS5 Secondary 3M'),
        },
        PS4: {
          primary: ps4Primary,
          primary2m: findExact('PS4 Primary 2M'),
          primary3m: findExact('PS4 Primary 3M'),
          secondary: ps4Secondary,
          secondary2m: findExact('PS4 Secondary 2M'),
          secondary3m: findExact('PS4 Secondary 3M'),
        },
      };
    }

    // Legacy fallback for games without console-specific Excel variants
    const genericPrimary = parseNum(
      variants.find((v) => v.name.toLowerCase().includes('primary'))?.price
    );
    const genericSecondary = parseNum(
      variants.find((v) => v.name.toLowerCase().includes('secondary'))?.price
    );
    const fallbackBase = parseNum(game?.rentPrice) || parseNum(game?.price) || 299;
    const pPrice = genericPrimary || fallbackBase;
    const sPrice = genericSecondary || parseNum(game?.rentPrice) || fallbackBase;
    const catPS5 = Boolean(game?.categories?.some((c) => c.toUpperCase() === 'PS5'));
    const catPS4 = Boolean(game?.categories?.some((c) => c.toUpperCase() === 'PS4'));
    return {
      hasConsoleSpecific: false,
      PS5: {
        primary: catPS5 || !catPS4 ? pPrice : 0,
        primary2m: 0,
        primary3m: 0,
        secondary: catPS5 || !catPS4 ? sPrice : 0,
        secondary2m: 0,
        secondary3m: 0,
      },
      PS4: {
        primary: catPS4 ? pPrice : 0,
        primary2m: 0,
        primary3m: 0,
        secondary: catPS4 ? sPrice : 0,
        secondary2m: 0,
        secondary3m: 0,
      },
    };
  }, [game]);

  const hasPS5 = consolePricing.PS5.primary > 0 || consolePricing.PS5.secondary > 0;
  const hasPS4 = consolePricing.PS4.primary > 0 || consolePricing.PS4.secondary > 0;

  const allowedMonths = useMemo<Array<1 | 2 | 3>>(() => {
    const raw = game?.allowedMonths;
    if (!Array.isArray(raw) || raw.length === 0) return [1, 2, 3];
    const valid = ([1, 2, 3] as const).filter((m) => raw.includes(m));
    return valid.length > 0 ? [...valid] : [1];
  }, [game?.allowedMonths]);

  const [selectedConsole, setSelectedConsole] = useState<'PS5' | 'PS4'>(hasPS5 ? 'PS5' : 'PS4');
  const [rentAccessType, setRentAccessType] = useState<'primary' | 'secondary'>('primary');
  const [rentMonths, setRentMonths] = useState<1 | 2 | 3>(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [infoVariant, setInfoVariant] = useState<'primary' | 'secondary' | null>(null);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [inlineTrailerActive, setInlineTrailerActive] = useState(false);
  const [mobileSectionTab, setMobileSectionTab] = useState<'about' | 'gallery'>('about');

  const [steamScreenshots, setSteamScreenshots] = useState<Array<{ thumb: string; full: string }>>([]);
  const [steamSummary, setSteamSummary] = useState<string>('');
  const [steamStorePrice, setSteamStorePrice] = useState<string>('');
  const [steamHeaderImage, setSteamHeaderImage] = useState<string>('');
  const galleryRef = useRef<HTMLDivElement>(null);
  const [galleryProgress, setGalleryProgress] = useState<number>(0);
  const [galleryCanScroll, setGalleryCanScroll] = useState<boolean>(false);

  // Keep selected console & access valid whenever the game or console changes
  useEffect(() => {
    const nextConsole: 'PS5' | 'PS4' =
      hasPS5 && hasPS4 ? selectedConsole : hasPS5 ? 'PS5' : 'PS4';
    if (nextConsole !== selectedConsole) {
      setSelectedConsole(nextConsole);
    }
    const prices = consolePricing[nextConsole];
    if (rentAccessType === 'primary' && prices.primary <= 0 && prices.secondary > 0) {
      setRentAccessType('secondary');
    } else if (rentAccessType === 'secondary' && prices.secondary <= 0 && prices.primary > 0) {
      setRentAccessType('primary');
    }
    if (!allowedMonths.includes(rentMonths)) {
      setRentMonths(allowedMonths[0]);
    }
  }, [consolePricing, hasPS5, hasPS4, selectedConsole, rentAccessType, allowedMonths, rentMonths]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const initConsole: 'PS5' | 'PS4' = hasPS5 ? 'PS5' : 'PS4';
    setSelectedConsole(initConsole);
    const initPrices = consolePricing[initConsole];
    setRentAccessType(
      initPrices.primary > 0 ? 'primary' : initPrices.secondary > 0 ? 'secondary' : 'primary'
    );
    setRentMonths(1);
    setSelectedImage(null);
    setIsAboutExpanded(false);
    setInlineTrailerActive(false);
    setMobileSectionTab('about');
    setSteamScreenshots([]);
    setSteamSummary('');
    setSteamStorePrice('');
    setSteamHeaderImage('');
    setGalleryProgress(0);

    if (gameTitle) {
      const lookupName = stripPlatformSuffix(gameTitle) || gameTitle;
      const cacheKey = lookupName.toLowerCase().trim();
      const cached = readSteamDetailsCache()[cacheKey];
      const dbHasScreenshots = Boolean(game?.screenshots && game.screenshots.length > 0);
      const dbHasDescription = Boolean(game?.description && game.description.trim().length > 20);

      if (cached && Date.now() - (cached.cachedAt || 0) < STEAM_CACHE_TTL_MS) {
        if (!dbHasScreenshots) setSteamScreenshots(cached.screenshots || []);
        if (!dbHasDescription) setSteamSummary(cached.summary || '');
        setSteamStorePrice(cached.storePrice || '');
        setSteamHeaderImage(cached.headerImage || '');
        return;
      }

      // Skip extra network lookup if DB already has both screenshots & description
      if (dbHasScreenshots && dbHasDescription) {
        return;
      }

      const fetchSteamDetails = async () => {
        try {
          const searchRes = await apiFetch(
            `/api/games/search?q=${encodeURIComponent(lookupName)}`
          );
          const searchData = await searchRes.json();
          if (searchData.games && searchData.games.length > 0) {
            const appId = searchData.games[0].steam_app_id;
            const detailsRes = await apiFetch(`/api/games/details/${appId}`);
            const details = await detailsRes.json();
            if (details) {
              const mappedShots: Array<{ thumb: string; full: string }> = Array.isArray(details.screenshots)
                ? details.screenshots.map((s: any) => ({
                    thumb: s.path_thumbnail || s.path_full,
                    full: s.path_full || s.path_thumbnail,
                  }))
                : [];
              const summary = details.short_description || '';
              const header = details.header_image || '';
              const storePrice = details.price_overview?.final_formatted || '';

              if (!dbHasScreenshots) setSteamScreenshots(mappedShots);
              if (!dbHasDescription) setSteamSummary(summary);
              if (header) setSteamHeaderImage(header);
              if (storePrice) setSteamStorePrice(storePrice);

              writeSteamDetailsCache(cacheKey, {
                screenshots: mappedShots,
                summary,
                storePrice,
                headerImage: header,
                cachedAt: Date.now(),
              });
            }
          }
        } catch {
          // Graceful fallback if backend isn't running
        }
      };
      fetchSteamDetails();
    }
  }, [gameTitle, hasPS5]);

  const similarGames = useMemo(() => {
    if (!game) return [];
    const currentGenres = new Set(parseGameGenres(game.genre).map((g) => g.toLowerCase()));
    const firstWord = game.title.split(/\s+/)[0]?.toLowerCase() || '';
    const pool = catalog.filter(
      (g) =>
        isGameAvailable(g) &&
        !g.categories?.some((c) => c.toLowerCase() === 'bundles') &&
        g.categories?.some((c) => String(c).toUpperCase().includes('PS'))
    );
    return pool
      .filter((g) => g.title !== game.title)
      .map((g) => {
        let score = 0;
        const gGenres = parseGameGenres(g.genre).map((x) => x.toLowerCase());
        const overlap = gGenres.filter((x) => currentGenres.has(x)).length;
        score += overlap * 4;
        if (firstWord.length > 3 && g.title.toLowerCase().includes(firstWord)) score += 3;
        if (g.categories?.some((c) => game.categories?.includes(c) && c !== 'Store')) score += 1;
        return { game: g, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((item) => item.game);
  }, [game, catalog]);

  if (!catalogLoaded && !game) {
    return (
      <div className="relative w-full pb-24 animate-pulse">
        <div className="relative w-full h-[50vh] min-h-[400px] md:h-[60vh] rounded-b-[3rem] overflow-hidden shadow-2xl bg-[#F5F4EE]" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-[#4B5563]">
        <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-wider mb-2">
          Game Not Found
        </h2>
        <p>The requested game could not be found in our catalog.</p>
        <button
          onClick={() => setSelectedCategory('Shop Games')}
          className="mt-6 px-6 py-2.5 rounded-full bg-gray-900 hover:bg-[#0B2D5B] text-white font-bold transition-colors cursor-pointer shadow-sm"
        >
          Browse Shop Games
        </button>
      </div>
    );
  }

  const displayScreenshots: Array<{ thumb: string; full: string }> =
    game.screenshots && game.screenshots.length > 0
      ? game.screenshots.map((url) => ({
          thumb: url.includes('steamstatic.com') && url.includes('.1920x1080.')
            ? url.replace('.1920x1080.', '.600x338.')
            : url,
          full: url,
        }))
      : steamScreenshots;

  const updateGalleryScrollMetrics = () => {
    const el = galleryRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setGalleryCanScroll(maxScroll > 6);
    setGalleryProgress(maxScroll > 0 ? Math.min(100, Math.max(0, (el.scrollLeft / maxScroll) * 100)) : 0);
  };

  useEffect(() => {
    const timer = setTimeout(updateGalleryScrollMetrics, 120);
    window.addEventListener('resize', updateGalleryScrollMetrics);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateGalleryScrollMetrics);
    };
  }, [displayScreenshots.length, mobileSectionTab]);

  const scrollGallery = (direction: 'left' | 'right') => {
    const el = galleryRef.current;
    if (!el) return;
    const delta = Math.max(240, el.clientWidth * 0.72);
    el.scrollBy({ left: direction === 'left' ? -delta : delta, behavior: 'smooth' });
  };

  const handleGallerySliderChange = (pct: number) => {
    const el = galleryRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollLeft = (pct / 100) * maxScroll;
    setGalleryProgress(pct);
  };

  const coverUrl =
    selectedImage ||
    (displayScreenshots.length > 0
      ? displayScreenshots[0].full
      : game.horizontalCoverUrl ||
        game.customCoverUrl ||
        steamHeaderImage ||
        getGameCoverUrl(game.title));

  // Exact per-console + per-access monthly prices from database variants
  const gameIsAvailable = isGameAvailable(game);
  const selectedConsolePrices = consolePricing[selectedConsole];
  const primaryMonthlyPrice = selectedConsolePrices.primary;
  const secondaryMonthlyPrice = selectedConsolePrices.secondary;
  const hasPrimaryOption = primaryMonthlyPrice > 0;
  const hasSecondaryOption = secondaryMonthlyPrice > 0;

  const activeAccessType: 'primary' | 'secondary' =
    rentAccessType === 'primary' && hasPrimaryOption
      ? 'primary'
      : rentAccessType === 'secondary' && hasSecondaryOption
      ? 'secondary'
      : hasPrimaryOption
      ? 'primary'
      : 'secondary';
  const activeMonthlyPrice =
    activeAccessType === 'primary' ? primaryMonthlyPrice : secondaryMonthlyPrice;
  const getPriceForMonths = (months: 1 | 2 | 3): number => {
    if (months === 1) return activeMonthlyPrice;
    const custom2m =
      activeAccessType === 'primary'
        ? selectedConsolePrices.primary2m
        : selectedConsolePrices.secondary2m;
    const custom3m =
      activeAccessType === 'primary'
        ? selectedConsolePrices.primary3m
        : selectedConsolePrices.secondary3m;
    if (months === 2 && custom2m > 0) return custom2m;
    if (months === 3 && custom3m > 0) return custom3m;
    return activeMonthlyPrice * months;
  };
  const totalRentPrice = getPriceForMonths(rentMonths);
  const accessLabel = activeAccessType === 'primary' ? 'Primary' : 'Secondary';
  const periodLabel = `${rentMonths} Month${rentMonths > 1 ? 's' : ''}`;
  const cartItemTitle = `${game.title} (${selectedConsole} ${accessLabel} - ${periodLabel})`;
  const inCart = cart.some((item) => item.title === cartItemTitle);

  const officialStorePrice =
    game.officialStorePrice || game.originalPrice || steamStorePrice || '';

  const rentGameToAdd = {
    ...game,
    title: cartItemTitle,
    price: `${totalRentPrice}Rs`,
    rentPrice: `${totalRentPrice}Rs`,
    rentPeriod: periodLabel,
    categories: Array.from(new Set([...(game.categories || []), selectedConsole])),
  };

  const whatsappUrl = gameIsAvailable
    ? buildWhatsAppOrderUrl(
        `Hi! I want to rent *${game.title}*\n• Console: ${selectedConsole}\n• Access: ${accessLabel}\n• Duration: ${periodLabel}\n• Price: ₹${totalRentPrice}`
      )
    : buildWhatsAppOrderUrl(
        `Hi! Is *${game.title}* currently available for rent? Please let me know when a slot opens.`
      );

  return (
    <div className="relative w-full pb-10 sm:pb-20">
      {/* Back Button */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-50">
        <button
          onClick={() => setSelectedCategory('Shop Games')}
          className="flex items-center gap-1.5 bg-[#F5F4EE]/90 backdrop-blur-md border border-[#E5E7EB] text-[#1F2937] hover:text-gray-900 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-medium text-[10px] sm:text-xs uppercase tracking-wider transition-all hover:bg-[#E5E7EB] shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Back
        </button>
      </div>

      {/* Hero Banner */}
      <div className="relative w-full h-[210px] sm:h-[380px] md:h-[55vh] rounded-b-2xl sm:rounded-b-[3rem] overflow-hidden shadow-lg sm:shadow-2xl bg-[#111827]">
        <img
          src={coverUrl}
          alt={game.title}
          fetchPriority="high"
          decoding="async"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(FALLBACK_COVER_SVG)) {
              img.src = FALLBACK_COVER_SVG;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover saturate-[1.2] transform hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 w-full p-4 sm:p-10 lg:p-14 flex flex-col items-start z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-1.5 sm:gap-2 mb-1.5 sm:mb-3 items-center"
          >
            <PlatformTags
              platforms={game.categories}
              tagColors={game.tagColors}
              className="flex gap-1.5 z-20 relative"
            />
            {parseGameGenres(game.genre).map((g) => (
              <span
                key={g}
                className="px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-xs font-semibold uppercase tracking-wider bg-[#0B2D5B]/85 backdrop-blur border border-white/25 text-white rounded-full shadow-sm"
              >
                {g}
              </span>
            ))}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-xl sm:text-5xl md:text-6xl font-bold text-white uppercase tracking-tight leading-tight mb-1.5 sm:mb-2 drop-shadow-lg line-clamp-2"
          >
            {game.title}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-wrap items-center gap-3 mt-1 drop-shadow-lg"
          >
            {game.trailer && (
              <button
                type="button"
                onClick={() => setPlayingTrailerUrl(game.trailer!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white hover:bg-amber-400 text-gray-900 text-[10px] sm:text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors shadow-lg"
              >
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-600" fill="currentColor" />
                <span>Watch Trailer</span>
              </button>
            )}
          </motion.div>
        </div>
      </div>

      {/* Main Content: Purchasing Panel First on Mobile */}
      <div className="px-3 sm:px-6 lg:px-12 xl:px-16 mt-4 sm:mt-8 md:mt-12 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8 md:gap-12 relative z-20">
        {/* Purchasing Column (First on Mobile, Right Sticky on Desktop — keeps pricing card + trust badges stacked cleanly with zero overlap) */}
        <div className="order-1 lg:order-2 space-y-3 sm:space-y-5 lg:sticky lg:top-[92px] lg:self-start">
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-gradient-to-b from-[#FCFBF6] to-[#F5F4EE] border border-[#E5E7EB] p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-lg space-y-3.5 sm:space-y-6"
          >
            {/* Unavailable notice if opened directly */}
            {!gameIsAvailable && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[11px] sm:text-xs font-bold text-amber-900">
                Currently out of stock / unavailable for rent. Message us on WhatsApp to check when a slot opens.
              </div>
            )}

            {/* Console Selector */}
            {hasPS5 && hasPS4 ? (
              <div className="space-y-1.5">
                <h3 className="text-[10px] sm:text-[11px] font-semibold text-[#4B5563] uppercase tracking-widest">
                  Select Platform
                </h3>
                <div className="flex p-1 bg-[#F5F4EE] rounded-xl border border-[#E5E7EB]">
                  {(['PS5', 'PS4'] as const).map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => {
                        setSelectedConsole(plat);
                        const p = consolePricing[plat];
                        if (p.primary > 0 && p.secondary <= 0) setRentAccessType('primary');
                        else if (p.secondary > 0 && p.primary <= 0) setRentAccessType('secondary');
                      }}
                      className={`flex-1 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                        selectedConsole === plat
                          ? 'bg-gray-900 text-white shadow-sm'
                          : 'text-[#4B5563] hover:text-[#1F2937]'
                      }`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>
              </div>
            ) : (hasPS5 || hasPS4) && (
              <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
                <span className="font-semibold text-[#4B5563] uppercase tracking-widest">Platform</span>
                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-semibold uppercase tracking-wider">
                  {hasPS5 ? 'PS5' : 'PS4'} Only
                </span>
              </div>
            )}

            {/* 1. Primary vs Secondary Access (only show available options for this console) */}
            {(hasPrimaryOption || hasSecondaryOption) && (
              <div className="space-y-2">
                <h3 className="text-[10px] sm:text-[11px] font-semibold text-[#4B5563] uppercase tracking-widest">
                  Select Access Type
                </h3>

                <div className={`grid ${hasPrimaryOption && hasSecondaryOption ? 'grid-cols-2 lg:grid-cols-1' : 'grid-cols-1'} gap-2`}>
                  {/* Primary Option */}
                  {hasPrimaryOption && (
                    <div
                      onClick={() => setRentAccessType('primary')}
                      className={`flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5 p-2.5 sm:p-3.5 rounded-xl border transition-all cursor-pointer ${
                        activeAccessType === 'primary'
                          ? 'bg-white border-gray-900 ring-1 ring-gray-900/15 shadow-sm'
                          : 'bg-[#FCFBF6] border-[#E5E7EB] hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div className="flex items-center justify-between lg:justify-start gap-2 sm:gap-3 w-full lg:w-auto">
                        <div className="flex items-center gap-1.5 sm:gap-2.5">
                          <div
                            className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              activeAccessType === 'primary' ? 'border-emerald-500' : 'border-[#D1D5DB]'
                            }`}
                          >
                            {activeAccessType === 'primary' && (
                              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                            )}
                          </div>
                          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-gray-900 whitespace-nowrap">
                            Primary
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInfoVariant('primary');
                          }}
                          className="text-[#4B5563] hover:text-gray-900 bg-[#F5F4EE] rounded-full p-1 cursor-pointer shrink-0"
                          title="What is Primary Access?"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="pl-5 lg:pl-0 text-sm font-semibold text-gray-900 shrink-0 whitespace-nowrap">
                        ₹{primaryMonthlyPrice.toLocaleString('en-IN')}
                        <span className="text-[10px] sm:text-xs font-normal text-[#6B7280]">/month</span>
                      </span>
                    </div>
                  )}

                  {/* Secondary Option */}
                  {hasSecondaryOption && (
                    <div
                      onClick={() => setRentAccessType('secondary')}
                      className={`flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5 p-2.5 sm:p-3.5 rounded-xl border transition-all cursor-pointer ${
                        activeAccessType === 'secondary'
                          ? 'bg-white border-gray-900 ring-1 ring-gray-900/15 shadow-sm'
                          : 'bg-[#FCFBF6] border-[#E5E7EB] hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div className="flex items-center justify-between lg:justify-start gap-2 sm:gap-3 w-full lg:w-auto">
                        <div className="flex items-center gap-1.5 sm:gap-2.5">
                          <div
                            className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              activeAccessType === 'secondary' ? 'border-emerald-500' : 'border-[#D1D5DB]'
                            }`}
                          >
                            {activeAccessType === 'secondary' && (
                              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                            )}
                          </div>
                          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-gray-900 whitespace-nowrap">
                            Secondary
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInfoVariant('secondary');
                          }}
                          className="text-[#4B5563] hover:text-gray-900 bg-[#F5F4EE] rounded-full p-1 cursor-pointer shrink-0"
                          title="What is Secondary Access?"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="pl-5 lg:pl-0 text-sm font-semibold text-gray-900 shrink-0 whitespace-nowrap">
                        ₹{secondaryMonthlyPrice.toLocaleString('en-IN')}
                        <span className="text-[10px] sm:text-xs font-normal text-[#6B7280]">/month</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. Duration Selection (1 Month, optional 2 Months, 3 Months Rent) */}
            {gameIsAvailable && activeMonthlyPrice > 0 && allowedMonths.length > 1 && (
              <div className="space-y-1.5 sm:space-y-2.5">
                <h3 className="text-[10px] sm:text-[11px] font-semibold text-[#4B5563] uppercase tracking-widest">
                  Rent Duration
                </h3>
                <div className={`grid ${allowedMonths.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                  {allowedMonths.map((months) => {
                    const priceForMonths = getPriceForMonths(months);
                    const active = rentMonths === months;
                    return (
                      <button
                        key={months}
                        type="button"
                        onClick={() => setRentMonths(months)}
                        className={`py-2 px-1.5 sm:py-2.5 sm:px-2 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-gray-900 text-white border-gray-900 shadow-md'
                            : 'bg-[#FCFBF6] text-gray-900 border-[#E5E7EB] hover:border-[#D1D5DB]'
                        }`}
                      >
                        <div className="text-[9px] sm:text-[10px] font-medium uppercase tracking-wider opacity-80">
                          {months} Mo{months > 1 ? 's' : ''}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold mt-0.5">₹{priceForMonths}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price & Official Store Price + Buttons */}
            <div className="pt-2.5 border-t border-[#E5E7EB] space-y-2.5 sm:space-y-3">
              {gameIsAvailable && activeMonthlyPrice > 0 && (
                <div className="flex justify-between items-end">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5 sm:mb-1">
                      <h3 className="text-[10px] sm:text-xs font-semibold text-[#4B5563] uppercase tracking-widest">
                        {accessLabel} • {periodLabel}
                      </h3>
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded uppercase tracking-widest border bg-blue-50 text-blue-600 border-blue-200">
                        {selectedConsole}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-4xl font-bold text-gray-900">
                        ₹{totalRentPrice.toLocaleString('en-IN')}
                        {rentMonths === 1 && (
                          <span className="text-xs sm:text-base font-semibold text-[#6B7280] ml-0.5">
                            /month
                          </span>
                        )}
                      </span>
                      {officialStorePrice && (
                        <span className="text-[11px] sm:text-xs font-normal text-gray-400 line-through">
                          Store price: {formatRupeeAmount(officialStorePrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-[1fr_1.35fr] lg:grid-cols-1 gap-2 sm:gap-3">
                <button
                  onClick={() => gameIsAvailable && !inCart && addToCart(rentGameToAdd, 'rent')}
                  disabled={inCart || !gameIsAvailable || activeMonthlyPrice <= 0}
                  className={`w-full py-3 sm:py-4 px-2 sm:px-6 rounded-xl sm:rounded-2xl font-semibold text-[10px] sm:text-sm uppercase tracking-wide sm:tracking-wider transition-all flex items-center justify-center gap-1 sm:gap-2 shadow-md sm:shadow-lg whitespace-nowrap ${
                    !gameIsAvailable || activeMonthlyPrice <= 0
                      ? 'bg-gray-200 text-gray-500 border border-transparent cursor-not-allowed shadow-inner'
                      : inCart
                      ? 'bg-gray-200 text-gray-500 border border-transparent cursor-default shadow-inner'
                      : 'bg-gray-900 hover:bg-gray-800 text-white border border-transparent hover:scale-[1.02] active:scale-95 cursor-pointer'
                  }`}
                >
                  {inCart ? <Check className="w-3.5 h-3.5 sm:w-5 sm:h-5 shrink-0" /> : <ShoppingCart className="w-3.5 h-3.5 sm:w-5 sm:h-5 shrink-0" />}
                  <span>
                    {!gameIsAvailable || activeMonthlyPrice <= 0
                      ? 'Unavailable'
                      : inCart
                      ? 'In Cart'
                      : 'Add To Cart'}
                  </span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 sm:py-3.5 px-2 sm:px-6 rounded-xl sm:rounded-2xl font-semibold text-[10px] sm:text-sm uppercase tracking-wide sm:tracking-wider transition-all flex items-center justify-center gap-1 sm:gap-2 shadow-md bg-[#25D366] hover:bg-[#128C7E] text-white whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>
                    {gameIsAvailable ? 'Order on WhatsApp' : 'Ask Availability'}
                  </span>
                </a>
              </div>

              <p className="hidden sm:block text-center text-[10px] text-[#9CA3AF] uppercase font-medium tracking-wider">
                Digital Delivery • Secure Access
              </p>
            </div>
          </motion.div>

          {/* Trust Badges (Compact Strip on Mobile) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex items-center sm:flex-col justify-center text-center gap-2 shadow-sm">
              <ShieldCheck className="w-4 h-4 sm:w-8 sm:h-8 text-green-500 shrink-0" />
              <span className="text-[10px] font-semibold uppercase text-[#1F2937] tracking-wider">
                Secure Delivery
              </span>
            </div>
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex items-center sm:flex-col justify-center text-center gap-2 shadow-sm">
              <Star className="w-4 h-4 sm:w-8 sm:h-8 text-amber-500 shrink-0" />
              <span className="text-[10px] font-semibold uppercase text-[#1F2937] tracking-wider">
                Top Rated
              </span>
            </div>
          </div>
        </div>

        {/* Left/Bottom Column: Mobile App Tabs + Desktop Full View */}
        <div className="order-2 lg:order-1 lg:col-span-2 space-y-4 sm:space-y-8">
          {/* Mobile Section Switcher Tabs */}
          <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-sm">
            <button
              type="button"
              onClick={() => setMobileSectionTab('about')}
              className={`py-2 px-3 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                mobileSectionTab === 'about' ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563]'
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setMobileSectionTab('gallery')}
              className={`py-2 px-3 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                mobileSectionTab === 'gallery' ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563]'
              }`}
            >
              Gallery {displayScreenshots.length > 0 ? `(${displayScreenshots.length})` : ''}
            </button>
          </div>

          {/* Inline Official Trailer (Fast click-to-play facade so page loads instantly) */}
          {game.trailer && (() => {
            const ytId = extractYouTubeVideoId(game.trailer);
            const isMp4 = game.trailer.toLowerCase().split('?')[0].endsWith('.mp4');
            const thumbUrl = ytId
              ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
              : coverUrl;

            return (
              <div className={`${mobileSectionTab === 'gallery' ? 'block' : 'hidden lg:block'} space-y-2.5`}>
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm lg:text-xl font-bold text-gray-900 uppercase tracking-wider">
                    Official Trailer
                  </h2>
                  <button
                    type="button"
                    onClick={() => setPlayingTrailerUrl(game.trailer!)}
                    className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[#0B2D5B] hover:underline cursor-pointer"
                  >
                    Open Fullscreen ↗
                  </button>
                </div>

                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-[#E5E7EB] shadow-md">
                  {inlineTrailerActive ? (
                    isMp4 ? (
                      <video
                        src={game.trailer}
                        controls
                        autoPlay
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <iframe
                        src={
                          ytId
                            ? `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`
                            : game.trailer
                        }
                        title={`${game.title} Trailer`}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setInlineTrailerActive(true)}
                      aria-label={`Play ${game.title} trailer`}
                      className="group relative w-full h-full cursor-pointer block"
                    >
                      <img
                        src={thumbUrl}
                        alt={`${game.title} trailer thumbnail`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5" fill="currentColor" />
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Gallery with Slide Arrows & Draggable Slidebar */}
          {displayScreenshots && displayScreenshots.length > 0 && (
            <div className={`${mobileSectionTab === 'gallery' ? 'block' : 'hidden lg:block'} space-y-3`}>
              <div className="flex items-center justify-between px-1">
                <h2 className="hidden lg:block text-xl font-bold text-gray-900 uppercase tracking-wider">
                  Gallery
                </h2>
                {galleryCanScroll && (
                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={() => scrollGallery('left')}
                      aria-label="Scroll gallery left"
                      className="w-8 h-8 rounded-full bg-[#FCFBF6] hover:bg-gray-900 hover:text-white border border-[#E5E7EB] flex items-center justify-center text-[#1F2937] shadow-xs transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollGallery('right')}
                      aria-label="Scroll gallery right"
                      className="w-8 h-8 rounded-full bg-[#FCFBF6] hover:bg-gray-900 hover:text-white border border-[#E5E7EB] flex items-center justify-center text-[#1F2937] shadow-xs transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div
                ref={galleryRef}
                onScroll={updateGalleryScrollMetrics}
                className="flex overflow-x-auto gap-3 sm:gap-4 pb-2 snap-x snap-mandatory gallery-scrollbar"
              >
                {displayScreenshots.map((shot, idx) => (
                  <img
                    key={shot.full + idx}
                    src={shot.thumb}
                    alt={`Screenshot ${idx + 1}`}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    onClick={() => setSelectedImage(shot.full)}
                    className={`h-32 sm:h-40 md:h-52 w-auto rounded-xl snap-start border shadow-md object-cover cursor-pointer transition-all shrink-0 ${
                      (selectedImage ? selectedImage === shot.full : idx === 0)
                        ? 'border-[#0B2D5B] ring-2 ring-[#0B2D5B]/30'
                        : 'border-[#E5E7EB] hover:opacity-85'
                    }`}
                  />
                ))}
              </div>

              {galleryCanScroll && (
                <div className="px-1 pt-0.5 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={galleryProgress}
                    onChange={(e) => handleGallerySliderChange(parseFloat(e.target.value))}
                    aria-label="Slide through gallery screenshots"
                    className="w-full h-1.5 rounded-full appearance-none bg-[#E5E7EB] accent-[#0B2D5B] cursor-pointer"
                  />
                  <span className="text-[10px] font-bold text-[#6B7280] whitespace-nowrap">
                    {displayScreenshots.length} photos
                  </span>
                </div>
              )}
            </div>
          )}

          {/* About This Game with Tight Mobile Clamp + Read More */}
          <div
            className={`${mobileSectionTab === 'about' ? 'block' : 'hidden lg:block'} bg-[#FCFBF6] border border-[#E5E7EB] p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-md sm:shadow-xl`}
          >
            <h2 className="text-sm sm:text-xl font-bold text-gray-900 uppercase tracking-wider mb-2.5 sm:mb-4 border-b border-[#E5E7EB] pb-2.5 sm:pb-4 flex items-center gap-2">
              About This Game
            </h2>
            {(() => {
              const aboutHtml =
                game.description ||
                steamSummary ||
                `Experience the epic journey of ${game.title}. Rent with instant QR login in Primary or Secondary access.`;
              const plainLen = aboutHtml.replace(/<[^>]*>?/gm, '').trim().length;
              const isLong = plainLen > 150;

              return (
                <div>
                  <div className={`relative ${isLong && !isAboutExpanded ? 'max-h-[110px] sm:max-h-[150px] overflow-hidden' : ''}`}>
                    <div
                      className="text-[#4B5563] text-xs sm:text-base leading-relaxed font-medium prose max-w-none prose-p:mb-3 sm:prose-p:mb-4 prose-a:text-blue-500 prose-ul:list-disc prose-ul:pl-4 prose-strong:text-gray-900"
                      dangerouslySetInnerHTML={{ __html: aboutHtml }}
                    />
                    {isLong && !isAboutExpanded && (
                      <div className="absolute inset-x-0 bottom-0 h-12 sm:h-14 bg-gradient-to-t from-[#FCFBF6] via-[#FCFBF6]/80 to-transparent pointer-events-none" />
                    )}
                  </div>

                  {isLong && (
                    <button
                      type="button"
                      onClick={() => setIsAboutExpanded((prev) => !prev)}
                      className="mt-3 sm:mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[11px] sm:text-xs font-medium uppercase tracking-wider text-gray-900 transition-colors cursor-pointer"
                    >
                      <span>{isAboutExpanded ? 'Show Less' : 'Read More'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isAboutExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* More Games Like This (Always visible below on mobile & desktop) */}
      {similarGames.length > 0 && (
        <section className="px-3 sm:px-6 lg:px-12 xl:px-16 mt-6 lg:mt-14">
          <div className="flex items-center gap-2.5 sm:gap-3 mb-3.5 sm:mb-6">
            <div className="w-1.5 h-4 bg-[#D1D5DB] rounded-full" />
            <h2 className="text-sm sm:text-lg font-bold tracking-widest text-[#1F2937] uppercase">
              More Games Like This
            </h2>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 hide-scrollbar md:grid md:grid-cols-5 md:gap-6 md:overflow-visible">
            {similarGames.map((sim) => {
              return (
                <div
                  key={sim.title}
                  onClick={() => setSelectedCategory('Game: ' + sim.title)}
                  className="w-[40vw] sm:w-[180px] md:w-auto shrink-0 snap-start bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[3/4] w-full bg-[#F5F4EE] overflow-hidden">
                    <GameCoverImage
                      title={sim.title}
                      customCoverUrl={sim.customCoverUrl}
                      className="w-full h-full object-cover"
                    />
                    <PlatformTags platforms={sim.categories} tagColors={sim.tagColors} />
                  </div>
                  <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between">
                    <h3 className="text-[11px] sm:text-xs font-medium text-[#1F2937] uppercase truncate">
                      {sim.title}
                    </h3>
                    <div className="mt-1.5 sm:mt-2 flex items-center justify-between">
                      <span className="inline-flex items-baseline gap-0.5 whitespace-nowrap">
                        <span className="text-xs sm:text-sm font-semibold text-gray-900">
                          {formatRupeeAmount(sim.rentPrice || sim.price)}
                        </span>
                        <span className="text-[9px] sm:text-[10px] font-semibold text-[#6B7280]">
                          /month
                        </span>
                      </span>
                      <span className="text-[9px] sm:text-[10px] font-medium uppercase text-emerald-600">
                        View →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Variant Info Modal */}
      <AnimatePresence>
        {infoVariant && (
          <VariantInfoModal variant={infoVariant} onClose={() => setInfoVariant(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

const VariantInfoModal = ({
  variant,
  onClose,
}: {
  variant: 'primary' | 'secondary';
  onClose: () => void;
}) => {
  const isPrimary = variant === 'primary';
  const details = isPrimary
    ? {
        title: 'Primary Access',
        points: [
          'Play the game directly from your own personal PSN account.',
          'Online multiplayer is supported and trophies are saved on your own account.',
          'Available in 1 Month, 2 Months, and 3 Months rental plans.',
          'Follow the Primary Return steps (deactivate & delete user) when your rent ends.',
        ],
      }
    : {
        title: 'Secondary Access',
        points: [
          'Play the game using the provided PSN account.',
          'Lower monthly rental price compared to Primary Access.',
          'Available in 1 Month, 2 Months, and 3 Months rental plans.',
        ],
      };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#F5F4EE]/80 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-2xl w-full max-w-md relative z-10 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#4B5563] hover:text-gray-900 bg-[#F5F4EE] rounded-full p-1 border border-[#E5E7EB] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900 uppercase tracking-wider mb-4 border-b border-[#E5E7EB] pb-4 pr-6 leading-tight">
          {details.title}
        </h3>
        <ul className="space-y-3 mb-6">
          {details.points.map((pt, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[13px] text-[#1F2937] leading-relaxed"
            >
              <span className="text-emerald-500 font-bold mt-0.5 shrink-0">•</span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <div className="bg-[#F5F4EE] p-5 rounded-2xl border border-[#E5E7EB]/80 shadow-inner">
          <p className="text-[11px] font-semibold text-red-400/90 uppercase tracking-widest flex items-center gap-1.5 mb-3 border-b border-[#E5E7EB]/50 pb-2">
            Important
          </p>
          <ul className="space-y-1.5 text-[11px] sm:text-xs text-[#4B5563] list-disc pl-4 marker:text-[#9CA3AF]">
            <li>Please read the access type carefully before ordering.</li>
            <li>Do not change the account email, password, or security settings.</li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
};
