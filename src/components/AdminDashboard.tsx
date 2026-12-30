import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpToLine,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Database,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  List,
  LogOut,
  MessageCircle,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore, Game, isGameAvailable } from '../context/StoreContext';
import { BrandMark } from './BrandLogo';
import { getGameCoverUrl } from '../utils/image';
import { CustomerReview, LOCAL_REVIEWS_KEY, compressImageForUpload } from '../utils/reviews';
import { DEFAULT_PS_PLUS_DATA, PsPlusSheetData, PsPlusTierPricing } from '../utils/sheetAvailability';
import { GAME_GENRES, parseGameGenres } from '../utils/genres';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://gamers-paradise-umzl.onrender.com';

type AdminTab = 'games' | 'hero' | 'subscriptions' | 'proofs' | 'rents';
type GameModalTab = 'info' | 'pricing' | 'media' | 'about';
type StatusFilter = 'all' | 'live' | 'hidden';
type PlatformFilter = 'all' | 'ps5' | 'ps4' | 'missing_cover';
type SortOption = 'az' | 'za' | 'priceLow' | 'priceHigh' | 'custom';

interface GameFormState {
  title: string;
  isAvailable: boolean;
  showInHero: boolean;
  hasPS5: boolean;
  hasPS4: boolean;
  ps5Primary: string;
  ps5Primary2m: string;
  ps5Primary3m: string;
  ps5Secondary: string;
  ps5Secondary2m: string;
  ps5Secondary3m: string;
  ps4Primary: string;
  ps4Primary2m: string;
  ps4Primary3m: string;
  ps4Secondary: string;
  ps4Secondary2m: string;
  ps4Secondary3m: string;
  allowedMonths: number[];
  mrp: string;
  customCoverUrl: string;
  horizontalCoverUrl: string;
  trailer: string;
  genre: string;
  description: string;
  screenshots: string[];
  originalGame?: Game;
}

const stripDigits = (val?: string) => (val || '').replace(/[^0-9]/g, '');
const parsePriceNum = (val?: string) => parseInt(stripDigits(val), 10) || 0;

function getVariantPrice(game: Game, exactLabel: string): string {
  const target = exactLabel.toLowerCase();
  const match = game.variants?.find((v) => v.name.trim().toLowerCase() === target);
  return match ? stripDigits(match.price) : '';
}

function getGameLowestMonthly(game: Game): number {
  const variantNums = (game.variants || [])
    .map((v) => parsePriceNum(v.price))
    .filter((n) => n > 0);
  if (variantNums.length > 0) return Math.min(...variantNums);
  return parsePriceNum(game.rentPrice) || parsePriceNum(game.price) || 0;
}

function gameToFormState(game?: Game): GameFormState {
  if (!game) {
    return {
      title: '',
      isAvailable: true,
      showInHero: false,
      hasPS5: true,
      hasPS4: false,
      ps5Primary: '',
      ps5Primary2m: '',
      ps5Primary3m: '',
      ps5Secondary: '',
      ps5Secondary2m: '',
      ps5Secondary3m: '',
      ps4Primary: '',
      ps4Primary2m: '',
      ps4Primary3m: '',
      ps4Secondary: '',
      ps4Secondary2m: '',
      ps4Secondary3m: '',
      allowedMonths: [1, 2, 3],
      mrp: '',
      customCoverUrl: '',
      horizontalCoverUrl: '',
      trailer: '',
      genre: '',
      description: '',
      screenshots: [],
    };
  }

  const ps5Primary = getVariantPrice(game, 'PS5 Primary');
  const ps5Primary2m = getVariantPrice(game, 'PS5 Primary 2M');
  const ps5Primary3m = getVariantPrice(game, 'PS5 Primary 3M');
  const ps5Secondary = getVariantPrice(game, 'PS5 Secondary');
  const ps5Secondary2m = getVariantPrice(game, 'PS5 Secondary 2M');
  const ps5Secondary3m = getVariantPrice(game, 'PS5 Secondary 3M');
  const ps4Primary = getVariantPrice(game, 'PS4 Primary');
  const ps4Primary2m = getVariantPrice(game, 'PS4 Primary 2M');
  const ps4Primary3m = getVariantPrice(game, 'PS4 Primary 3M');
  const ps4Secondary = getVariantPrice(game, 'PS4 Secondary');
  const ps4Secondary2m = getVariantPrice(game, 'PS4 Secondary 2M');
  const ps4Secondary3m = getVariantPrice(game, 'PS4 Secondary 3M');

  const cats = (game.categories || []).map((c) => c.toUpperCase());
  const hasPS5 = cats.includes('PS5') || Boolean(ps5Primary || ps5Secondary);
  const hasPS4 = cats.includes('PS4') || Boolean(ps4Primary || ps4Secondary);
  const rawAllowed = Array.isArray(game.allowedMonths) && game.allowedMonths.length > 0
    ? ([1, 2, 3] as const).filter((m) => game.allowedMonths!.includes(m))
    : [1, 2, 3];
  const allowedMonths = rawAllowed.includes(1) ? [...rawAllowed] : [1, ...rawAllowed];

  return {
    title: game.title,
    isAvailable: isGameAvailable(game),
    showInHero: Boolean(game.showInHero),
    hasPS5,
    hasPS4,
    ps5Primary,
    ps5Primary2m,
    ps5Primary3m,
    ps5Secondary,
    ps5Secondary2m,
    ps5Secondary3m,
    ps4Primary,
    ps4Primary2m,
    ps4Primary3m,
    ps4Secondary,
    ps4Secondary2m,
    ps4Secondary3m,
    allowedMonths,
    mrp: stripDigits(game.officialStorePrice || game.originalPrice),
    customCoverUrl: game.customCoverUrl || '',
    horizontalCoverUrl: game.horizontalCoverUrl || '',
    trailer: game.trailer || '',
    genre: game.genre || '',
    description: game.description || '',
    screenshots: Array.isArray(game.screenshots) ? [...game.screenshots] : [],
    originalGame: game,
  };
}

function formStateToGame(form: GameFormState): Game {
  const variants: Array<{ name: string; price: string }> = [];
  const pushVariant = (name: string, val: string) => {
    const d = stripDigits(val);
    if (d) variants.push({ name, price: `${d}Rs` });
  };
  if (form.hasPS5) {
    pushVariant('PS5 Primary', form.ps5Primary);
    pushVariant('PS5 Primary 2M', form.ps5Primary2m);
    pushVariant('PS5 Primary 3M', form.ps5Primary3m);
    pushVariant('PS5 Secondary', form.ps5Secondary);
    pushVariant('PS5 Secondary 2M', form.ps5Secondary2m);
    pushVariant('PS5 Secondary 3M', form.ps5Secondary3m);
  }
  if (form.hasPS4) {
    pushVariant('PS4 Primary', form.ps4Primary);
    pushVariant('PS4 Primary 2M', form.ps4Primary2m);
    pushVariant('PS4 Primary 3M', form.ps4Primary3m);
    pushVariant('PS4 Secondary', form.ps4Secondary);
    pushVariant('PS4 Secondary 2M', form.ps4Secondary2m);
    pushVariant('PS4 Secondary 3M', form.ps4Secondary3m);
  }

  const numericPrices = variants
    .filter((v) => !v.name.endsWith('2M') && !v.name.endsWith('3M'))
    .map((v) => parsePriceNum(v.price))
    .filter((n) => n > 0);
  const existingFallback = form.originalGame ? parsePriceNum(form.originalGame.price) : 0;
  const minPrice = numericPrices.length > 0 ? Math.min(...numericPrices) : existingFallback;

  const mrpDigits = stripDigits(form.mrp);
  const mrpNum = parseInt(mrpDigits, 10) || 0;

  const categories = ['Store'];
  if (form.hasPS5) categories.push('PS5');
  if (form.hasPS4) categories.push('PS4');

  const base: Game = {
    ...(form.originalGame || {}),
    title: form.title.trim(),
    price: minPrice > 0 ? `${minPrice}Rs` : '0Rs',
    rentPrice: minPrice > 0 ? `${minPrice}Rs` : undefined,
    originalPrice: mrpNum > 0 ? `${mrpNum}Rs` : undefined,
    officialStorePrice: mrpNum > 0 ? `₹${mrpNum.toLocaleString('en-IN')}` : undefined,
    onSale: mrpNum > 0,
    isRentable: form.isAvailable,
    isAvailable: form.isAvailable,
    showInHero: form.showInHero,
    allowedMonths: [1, 2, 3].filter((m) => m === 1 || form.allowedMonths.includes(m)),
    categories,
    variants: variants.length > 0 ? variants : form.originalGame?.variants || [],
    customCoverUrl: form.customCoverUrl.trim(),
    horizontalCoverUrl: form.horizontalCoverUrl.trim(),
    trailer: form.trailer.trim(),
    genre: parseGameGenres(form.genre).join(', '),
    description: form.description,
    screenshots: form.screenshots.map((s) => s.trim()).filter(Boolean),
  };

  return base;
}

export default function AdminDashboard() {
  const {
    catalog,
    heroOrder,
    setHeroOrder,
    updateGame,
    addGame,
    removeGame,
    setIsAdmin,
    psPlusData,
    updatePsPlusData,
    subscriptions,
    addSubscription,
    updateSubscription,
    removeSubscription,
    showToast,
    setConfirmReq,
    setSelectedCategory,
    customGenres,
    saveCustomGenres,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('games');

  // Games tab state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('live');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('az');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewAll, setViewAll] = useState(false);
  const itemsPerPage = 20;

  // Edit / Add game modal state
  const [showGameModal, setShowGameModal] = useState(false);
  const [gameModalTab, setGameModalTab] = useState<GameModalTab>('info');
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [formData, setFormData] = useState<GameFormState>(gameToFormState());
  const [steamResults, setSteamResults] = useState<any[]>([]);
  const [isSearchingSteam, setIsSearchingSteam] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isSavingGame, setIsSavingGame] = useState(false);
  const [newCustomGenre, setNewCustomGenre] = useState('');

  const allGenreOptions = useMemo(() => {
    const builtInSet = new Set<string>(GAME_GENRES.map((g) => g.toLowerCase()));
    const seen = new Map<string, { label: string; isCustom: boolean }>();
    for (const g of GAME_GENRES) {
      seen.set(g.toLowerCase(), { label: g, isCustom: false });
    }
    for (const g of customGenres) {
      const k = g.trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.set(k, { label: g.trim(), isCustom: true });
      }
    }
    for (const game of catalog) {
      for (const g of parseGameGenres(game.genre)) {
        const k = g.toLowerCase();
        if (k && !seen.has(k)) {
          seen.set(k, { label: g, isCustom: !builtInSet.has(k) });
        }
      }
    }
    return Array.from(seen.values());
  }, [customGenres, catalog]);

  const handleAddCustomGenre = async (rawName?: string) => {
    const cleaned = (rawName ?? newCustomGenre).trim();
    if (!cleaned) return;
    const existsInBuiltIn = GAME_GENRES.some((g) => g.toLowerCase() === cleaned.toLowerCase());
    const existsInCustom = customGenres.some((g) => g.toLowerCase() === cleaned.toLowerCase());
    if (!existsInBuiltIn && !existsInCustom) {
      await saveCustomGenres([...customGenres, cleaned]);
      showToast(`Saved custom genre "${cleaned}"`, 'success');
    }
    const current = parseGameGenres(formData.genre);
    if (!current.some((g) => g.toLowerCase() === cleaned.toLowerCase())) {
      setFormData((prev) => ({ ...prev, genre: [...parseGameGenres(prev.genre), cleaned].join(', ') }));
    }
    setNewCustomGenre('');
  };

  const handleRemoveCustomGenre = async (genreToRemove: string) => {
    const next = customGenres.filter((g) => g.toLowerCase() !== genreToRemove.toLowerCase());
    await saveCustomGenres(next);
    showToast(`Removed saved genre "${genreToRemove}"`, 'info');
  };

  // Hero tab state
  const [heroAddSearch, setHeroAddSearch] = useState('');

  // Reviews & Proofs tab state
  const [proofs, setProofs] = useState<string[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [proofSubTab, setProofSubTab] = useState<'reviews' | 'proofs'>('reviews');

  // Rents tab state
  const [rents, setRents] = useState<any[]>([]);
  const [rentFilter, setRentFilter] = useState<'active' | 'done' | 'all'>('active');
  const [showRentModal, setShowRentModal] = useState(false);
  const defaultRent = {
    customerName: '',
    mobileNumber: '',
    totalAmount: '',
    items: [{ title: '', startDate: '', endDate: '' }],
  };
  const [rentFormData, setRentFormData] = useState(defaultRent);
  const [activeRentSearchIdx, setActiveRentSearchIdx] = useState<number | null>(null);

  // Subscriptions tab state
  const defaultSub = {
    name: '',
    logoUrl: '',
    bannerUrl: '',
    themeColor: '#10b981',
    badge: '',
    description: '',
    pricing: [{ duration: '', price: '', originalPrice: '' }],
    details: '',
  };
  const [subFormData, setSubFormData] = useState(defaultSub);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);

  // Editable PS Plus Extra & Deluxe pricing state
  const [psPlusDraft, setPsPlusDraft] = useState<PsPlusSheetData>(psPlusData);
  const [savingPsPlus, setSavingPsPlus] = useState(false);

  useEffect(() => {
    setPsPlusDraft(psPlusData);
  }, [psPlusData]);

  const handlePsPlusFieldChange = (
    tier: 'extra' | 'deluxe',
    field: keyof PsPlusTierPricing,
    value: string
  ) => {
    const num = Math.max(0, parseInt(value.replace(/[^0-9]/g, ''), 10) || 0);
    setPsPlusDraft((prev) => ({
      ...prev,
      [tier]: {
        ...prev[tier],
        [field]: num,
      },
    }));
  };

  const handleSavePsPlus = async () => {
    setSavingPsPlus(true);
    try {
      await updatePsPlusData(psPlusDraft);
    } finally {
      setSavingPsPlus(false);
    }
  };

  const handleResetPsPlus = () => {
    setConfirmReq({
      message: 'Reset PS Plus Extra & Deluxe prices back to the original Excel values?',
      onConfirm: () => {
        setPsPlusDraft(DEFAULT_PS_PLUS_DATA);
        updatePsPlusData(DEFAULT_PS_PLUS_DATA);
      },
    });
  };

  useEffect(() => {
    fetchRents();
    fetchProofs();
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/reviews`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setReviews(data);
          try {
            localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(data));
          } catch {}
        }
      }
    } catch {
      // ignore initial error
    }
  };

  const fetchProofs = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/proofs`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setProofs(data);
      }
    } catch {
      // ignore initial error
    }
  };

  const fetchRents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/rents`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setRents(data);
      }
    } catch {
      // ignore initial error
    }
  };

  // KPI metrics
  const stats = useMemo(() => {
    const live = catalog.filter((g) => isGameAvailable(g));
    const hidden = catalog.length - live.length;
    const missingCover = live.filter((g) => !g.customCoverUrl || !g.customCoverUrl.trim()).length;
    const heroCount = catalog.filter((g) => g.showInHero).length;
    const activeRents = rents.filter((r) => String(r.status || '').toUpperCase() !== 'DONE').length;
    return { total: catalog.length, live: live.length, hidden, missingCover, heroCount, activeRents };
  }, [catalog, rents]);

  // Filtered games list
  const filteredGames = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return catalog
      .filter((game) => {
        if (q && !game.title.toLowerCase().includes(q)) return false;

        const avail = isGameAvailable(game);
        if (statusFilter === 'live' && !avail) return false;
        if (statusFilter === 'hidden' && avail) return false;

        const cats = (game.categories || []).map((c) => c.toUpperCase());
        const hasPS5 = cats.includes('PS5') || Boolean(getVariantPrice(game, 'PS5 Primary') || getVariantPrice(game, 'PS5 Secondary'));
        const hasPS4 = cats.includes('PS4') || Boolean(getVariantPrice(game, 'PS4 Primary') || getVariantPrice(game, 'PS4 Secondary'));
        if (platformFilter === 'ps5' && !hasPS5) return false;
        if (platformFilter === 'ps4' && !hasPS4) return false;
        if (platformFilter === 'missing_cover' && game.customCoverUrl && game.customCoverUrl.trim()) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'az') return a.title.localeCompare(b.title);
        if (sortBy === 'za') return b.title.localeCompare(a.title);
        if (sortBy === 'priceLow') return getGameLowestMonthly(a) - getGameLowestMonthly(b);
        if (sortBy === 'priceHigh') return getGameLowestMonthly(b) - getGameLowestMonthly(a);
        return 0;
      });
  }, [catalog, searchTerm, statusFilter, platformFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredGames.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const displayedGames = viewAll ? filteredGames : filteredGames.slice(startIndex, startIndex + itemsPerPage);

  // Ordered hero games
  const heroGames = useMemo(() => {
    const featured = catalog.filter((g) => g.showInHero);
    return featured.sort((a, b) => {
      const ia = heroOrder.indexOf(a.title);
      const ib = heroOrder.indexOf(b.title);
      if (ia === -1 && ib === -1) return a.title.localeCompare(b.title);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [catalog, heroOrder]);

  const heroAddCandidates = useMemo(() => {
    const q = heroAddSearch.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter((g) => !g.showInHero && g.title.toLowerCase().includes(q))
      .sort((a, b) => Number(isGameAvailable(b)) - Number(isGameAvailable(a)))
      .slice(0, 8);
  }, [catalog, heroAddSearch]);

  const openAddGame = () => {
    setEditingTitle(null);
    setGameModalTab('info');
    setFormData(gameToFormState());
    setSteamResults([]);
    setShowGameModal(true);
  };

  const openEditGame = (game: Game) => {
    setEditingTitle(game.title);
    setGameModalTab('info');
    setFormData(gameToFormState(game));
    setSteamResults([]);
    setShowGameModal(true);
  };

  const handlePreviewStore = (title?: string) => {
    setIsAdmin(false);
    try {
      localStorage.setItem('gaming_admin', 'false');
    } catch {}
    if (title) {
      setSelectedCategory(`Game: ${title}`);
    } else {
      setSelectedCategory('Store');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    try {
      localStorage.removeItem('gaming_admin');
    } catch {}
    window.location.href = '/';
  };

  const handleToggleAvailability = (game: Game) => {
    const nextAvail = !isGameAvailable(game);
    updateGame(game.title, { ...game, isAvailable: nextAvail, isRentable: nextAvail });
    showToast(`${game.title} is now ${nextAvail ? 'Live' : 'Hidden'}`, 'success');
  };

  const handleToggleHero = (game: Game) => {
    const nextHero = !game.showInHero;
    updateGame(game.title, { ...game, showInHero: nextHero });
    if (nextHero) {
      const nextOrder = [game.title, ...heroOrder.filter((t) => t !== game.title)];
      setHeroOrder(nextOrder);
      showToast(`Added ${game.title} to Hero Banner`, 'success');
    } else {
      setHeroOrder(heroOrder.filter((t) => t !== game.title));
      showToast(`Removed ${game.title} from Hero Banner`, 'success');
    }
  };

  const handleMoveHero = (title: string, direction: 'top' | 'up' | 'down') => {
    const list = heroGames.map((g) => g.title);
    const idx = list.indexOf(title);
    if (idx === -1) return;
    if (direction === 'top' && idx > 0) {
      list.splice(idx, 1);
      list.unshift(title);
    } else if (direction === 'up' && idx > 0) {
      [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
    } else if (direction === 'down' && idx < list.length - 1) {
      [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
    } else {
      return;
    }
    setHeroOrder(list);
    showToast('Hero order updated', 'success');
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Game title is required', 'error');
      return;
    }
    if (!formData.hasPS5 && !formData.hasPS4) {
      showToast('Select at least one platform (PS5 or PS4)', 'error');
      return;
    }
    const gameObj = formStateToGame(formData);
    const builtInSet = new Set<string>(GAME_GENRES.map((g) => g.toLowerCase()));
    const customSet = new Set<string>(customGenres.map((g) => g.toLowerCase()));
    const newlyTypedGenres = parseGameGenres(gameObj.genre).filter(
      (g) => !builtInSet.has(g.toLowerCase()) && !customSet.has(g.toLowerCase())
    );
    setIsSavingGame(true);
    try {
      if (newlyTypedGenres.length > 0) {
        await saveCustomGenres([...customGenres, ...newlyTypedGenres]);
      }
      if (editingTitle) {
        await updateGame(editingTitle, gameObj);
        showToast(`Updated ${gameObj.title}`, 'success');
      } else {
        await addGame(gameObj);
        showToast(`Added ${gameObj.title}`, 'success');
      }
      setShowGameModal(false);
    } finally {
      setIsSavingGame(false);
    }
  };

  const searchSteam = async (query: string) => {
    if (!query.trim()) return;
    setIsSearchingSteam(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/games/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSteamResults(data.games || []);
      if (!data.games || data.games.length === 0) {
        showToast('No Steam matches found', 'error');
      }
    } catch {
      showToast('Failed to search Steam', 'error');
    } finally {
      setIsSearchingSteam(false);
    }
  };

  const selectSteamGame = async (appid: number | string) => {
    setIsSearchingSteam(true);
    try {
      let details: any = null;
      const res = await fetch(`${API_BASE_URL}/api/games/details/${appid}`);
      if (res.ok) {
        details = await res.json();
      } else {
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(`https://store.steampowered.com/api/appdetails?appids=${appid}&l=english`)}`;
        const proxyRes = await fetch(proxyUrl);
        if (!proxyRes.ok) throw new Error('Details not found');
        const proxyData = await proxyRes.json();
        const raw = JSON.parse(proxyData.contents);
        if (raw?.[appid]?.success) details = raw[appid].data;
      }
      if (!details) throw new Error('Details missing');

      const steamGame = steamResults.find((g) => g.steam_app_id === appid);
      const screenshots = (details.screenshots || []).map((s: any) => s.path_full).filter(Boolean);
      const rawDesc =
        details.detailed_description || details.about_the_game || details.short_description || '';

      setFormData((prev) => ({
        ...prev,
        // Keep existing title when editing so we never collide with another DB row
        title: editingTitle ? prev.title : details.name || steamGame?.title || prev.title,
        description: rawDesc || prev.description,
        customCoverUrl:
          steamGame?.library_image_url || steamGame?.header_image_url || prev.customCoverUrl,
        horizontalCoverUrl: details.header_image || prev.horizontalCoverUrl,
        screenshots: screenshots.length > 0 ? screenshots : prev.screenshots,
      }));
      setSteamResults([]);
      showToast('Cover, screenshots & description filled from Steam', 'success');
    } catch {
      showToast('Failed to fetch Steam details', 'error');
    } finally {
      setIsSearchingSteam(false);
    }
  };

  const handleCoverUpload = (file: File) => {
    setIsUploadingCover(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64Image = reader.result as string;
        const res = await fetch(`${API_BASE_URL}/api/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: formData.title || 'untitled', base64Image }),
        });
        const data = await res.json();
        if (data.url) {
          setFormData((prev) => ({ ...prev, customCoverUrl: data.url }));
          showToast('Cover uploaded', 'success');
        } else {
          showToast('Cover upload failed', 'error');
        }
      } catch {
        showToast('Network error uploading cover', 'error');
      } finally {
        setIsUploadingCover(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProofUpload = async (file: File) => {
    setIsUploadingProof(true);
    try {
      const { dataUrl, originalKB, compressedKB } = await compressImageForUpload(file, {
        maxDim: 1200,
        maxKB: 350,
        initialQuality: 0.85,
      });
      const res = await fetch(`${API_BASE_URL}/api/upload-proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Image: dataUrl }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Proof uploaded (${originalKB} KB → ${compressedKB} KB)`, 'success');
        fetchProofs();
      } else {
        showToast(data.error || 'Proof upload failed', 'error');
      }
    } catch {
      showToast('Failed to compress or upload proof screenshot', 'error');
    } finally {
      setIsUploadingProof(false);
    }
  };

  const handleDeleteReview = (rev: CustomerReview) => {
    setConfirmReq({
      message: `Delete review by "${rev.name}"?`,
      onConfirm: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/reviews/${encodeURIComponent(rev.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            const next = Array.isArray(data.reviews)
              ? data.reviews
              : reviews.filter((r) => r.id !== rev.id);
            setReviews(next);
            try {
              localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(next));
            } catch {}
            showToast('Review deleted', 'success');
          } else {
            showToast(data.error || 'Failed to delete review', 'error');
          }
        } catch {
          showToast('Network error deleting review', 'error');
        }
      },
    });
  };

  const handleDeleteProof = (url: string) => {
    setConfirmReq({
      message: 'Permanently delete this proof screenshot?',
      onConfirm: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/proofs`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
          });
          if (res.ok) {
            setProofs((prev) => prev.filter((p) => p !== url));
            showToast('Proof deleted', 'success');
          } else {
            showToast('Failed to delete proof', 'error');
          }
        } catch {
          showToast('Network error deleting proof', 'error');
        }
      },
    });
  };

  const handleSaveRent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rentFormData.customerName.trim() || !rentFormData.mobileNumber.trim()) {
      showToast('Customer name and mobile number are required', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/rents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: rentFormData.customerName.trim(),
          mobileNumber: rentFormData.mobileNumber.trim(),
          totalAmount: parseInt(rentFormData.totalAmount, 10) || 0,
          items: rentFormData.items.filter((i) => i.title.trim()),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRents((prev) => [data.data, ...prev]);
        setShowRentModal(false);
        setRentFormData(defaultRent);
        showToast('Rent record added', 'success');
      } else {
        showToast('Failed to save rent record', 'error');
      }
    } catch {
      showToast('Network error saving rent record', 'error');
    }
  };

  const markRentDone = (id: string) => {
    setConfirmReq({
      message: 'Mark this rent as completed / returned?',
      onConfirm: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/rents/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'DONE' }),
          });
          if (res.ok) {
            setRents((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'DONE' } : r)));
            showToast('Rent marked as completed', 'success');
          } else {
            showToast('Failed to update rent', 'error');
          }
        } catch {
          showToast('Network error updating rent', 'error');
        }
      },
    });
  };

  const deleteRent = (id: string) => {
    setConfirmReq({
      message: 'Delete this rent record permanently?',
      onConfirm: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/rents/${id}`, { method: 'DELETE' });
          if (res.ok) {
            setRents((prev) => prev.filter((r) => r.id !== id));
            showToast('Rent record deleted', 'success');
          } else {
            showToast('Failed to delete rent', 'error');
          }
        } catch {
          showToast('Network error deleting rent', 'error');
        }
      },
    });
  };

  const calculateRemainingDays = (item: any, createdAt: string) => {
    if (item.endDate) {
      const end = new Date(item.endDate);
      return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    }
    if (!item.rentPeriod || item.rentPeriod === 'Limited') return null;
    const end = new Date(createdAt);
    const parts = String(item.rentPeriod).split(' ');
    const num = parseInt(parts[0], 10);
    const unit = (parts[1] || '').toLowerCase();
    if (unit.includes('month')) end.setMonth(end.getMonth() + num);
    else if (unit.includes('day')) end.setDate(end.getDate() + num);
    else if (unit.includes('week')) end.setDate(end.getDate() + num * 7);
    else if (unit.includes('year')) end.setFullYear(end.getFullYear() + num);
    else return null;
    return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  const filteredRents = useMemo(() => {
    return rents.filter((r) => {
      const isDone = String(r.status || '').toUpperCase() === 'DONE';
      if (rentFilter === 'active') return !isDone;
      if (rentFilter === 'done') return isDone;
      return true;
    });
  }, [rents, rentFilter]);

  const handleSaveSubscription = () => {
    if (!subFormData.name.trim()) {
      showToast('Subscription name is required', 'error');
      return;
    }
    const pricing = subFormData.pricing.filter((p) => p.duration.trim() && p.price.trim());
    if (pricing.length === 0) {
      showToast('Add at least one pricing option', 'error');
      return;
    }
    const newSub = {
      id: editingSubId || Date.now().toString(),
      name: subFormData.name.trim(),
      logoUrl: subFormData.logoUrl.trim(),
      bannerUrl: subFormData.bannerUrl.trim(),
      themeColor: subFormData.themeColor || '#10b981',
      badge: subFormData.badge.trim(),
      description: subFormData.description.trim(),
      pricing,
      details: subFormData.details
        .split('\n')
        .map((d) => d.trim())
        .filter(Boolean),
    };
    if (editingSubId) {
      updateSubscription(editingSubId, newSub);
      showToast('Subscription updated', 'success');
    } else {
      addSubscription(newSub);
      showToast('Subscription added', 'success');
    }
    setSubFormData(defaultSub);
    setEditingSubId(null);
  };

  const navItems: Array<{ id: AdminTab; label: string; shortLabel: string; icon: any; badge?: number }> = [
    { id: 'games', label: 'Games', shortLabel: 'Games', icon: Gamepad2, badge: stats.live },
    { id: 'hero', label: 'Hero Banner', shortLabel: 'Hero', icon: Star, badge: stats.heroCount },
    { id: 'subscriptions', label: 'PS Plus & Subs', shortLabel: 'PS Plus', icon: Crown },
    { id: 'proofs', label: 'Reviews & Proofs', shortLabel: 'Reviews', icon: ShieldCheck, badge: reviews.length + proofs.length },
    { id: 'rents', label: 'Rent Tracker', shortLabel: 'Rents', icon: Clock, badge: stats.activeRents },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4EE] text-[#1F2937] font-sans pb-24 md:pb-12">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#FCFBF6]/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-13 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <BrandMark variant="badge" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 shadow-xs" />
            <div className="min-w-0">
              <h1 className="text-xs sm:text-base font-bold uppercase tracking-wider text-[#0B2D5B] truncate">
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Gamers Paradise Admin</span>
              </h1>
              <p className="hidden sm:block text-[11px] text-[#6B7280] font-medium truncate">
                Manage catalogue, PS5/PS4 pricing, Hero banner, proofs &amp; active rents
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openAddGame}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B2D5B] hover:bg-[#0B2D5B]/90 text-white text-[11px] font-semibold uppercase tracking-wider shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={() => handlePreviewStore()}
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[#1F2937] text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer"
              title="View Store"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Store</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Desktop Navigation Tabs (Mobile uses fixed bottom tab bar) */}
        <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto hide-scrollbar">
          <div className="flex items-center gap-1 pb-2 pt-1 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0B2D5B] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-gray-900 hover:bg-[#E5E7EB]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                        active ? 'bg-white/20 text-white' : 'bg-[#E5E7EB] text-[#374151]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 space-y-3.5 sm:space-y-5">
        {/* ================= GAMES TAB ================= */}
        {activeTab === 'games' && (
          <div className="space-y-3 sm:space-y-4">
            {/* Clickable KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {[
                {
                  label: 'Live on Store',
                  value: stats.live,
                  active: statusFilter === 'live' && platformFilter === 'all',
                  accent: 'text-emerald-700',
                  onClick: () => {
                    setStatusFilter('live');
                    setPlatformFilter('all');
                    setCurrentPage(1);
                  },
                },
                {
                  label: 'Hidden Games',
                  value: stats.hidden,
                  active: statusFilter === 'hidden',
                  accent: 'text-amber-700',
                  onClick: () => {
                    setStatusFilter('hidden');
                    setPlatformFilter('all');
                    setCurrentPage(1);
                  },
                },
                {
                  label: 'Missing Cover',
                  value: stats.missingCover,
                  active: platformFilter === 'missing_cover',
                  accent: 'text-rose-700',
                  onClick: () => {
                    setStatusFilter('live');
                    setPlatformFilter('missing_cover');
                    setCurrentPage(1);
                  },
                },
                {
                  label: 'Total in Database',
                  value: stats.total,
                  active: statusFilter === 'all' && platformFilter === 'all',
                  accent: 'text-[#0B2D5B]',
                  onClick: () => {
                    setStatusFilter('all');
                    setPlatformFilter('all');
                    setCurrentPage(1);
                  },
                },
              ].map((kpi) => (
                <button
                  key={kpi.label}
                  type="button"
                  onClick={kpi.onClick}
                  className={`text-left bg-[#FCFBF6] rounded-xl sm:rounded-2xl p-2.5 sm:p-4 border transition-all cursor-pointer ${
                    kpi.active
                      ? 'border-[#0B2D5B] ring-1 ring-[#0B2D5B]/20 shadow-sm'
                      : 'border-[#E5E7EB] hover:border-[#D1D5DB]'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-medium uppercase tracking-wider sm:tracking-widest text-[#6B7280] truncate">
                    {kpi.label}
                  </div>
                  <div className={`text-lg sm:text-2xl font-bold mt-0.5 sm:mt-1 ${kpi.accent}`}>{kpi.value}</div>
                </button>
              ))}
            </div>

            {/* Toolbar */}
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex flex-col lg:flex-row gap-2 sm:gap-3 lg:items-center lg:justify-between shadow-xs">
              <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:gap-2.5 flex-1">
                <div className="relative col-span-2 sm:flex-1 sm:max-w-sm">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search games..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-8 sm:pl-9 pr-3 py-2 sm:py-2.5 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-xs font-medium text-gray-900 placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0B2D5B]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as StatusFilter);
                    setCurrentPage(1);
                  }}
                  className="px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#1F2937] focus:outline-none focus:border-[#0B2D5B]"
                >
                  <option value="live">Live Only</option>
                  <option value="hidden">Hidden Only</option>
                  <option value="all">All Status</option>
                </select>

                <select
                  value={platformFilter}
                  onChange={(e) => {
                    setPlatformFilter(e.target.value as PlatformFilter);
                    setCurrentPage(1);
                  }}
                  className="px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#1F2937] focus:outline-none focus:border-[#0B2D5B]"
                >
                  <option value="all">All Platforms</option>
                  <option value="ps5">PS5</option>
                  <option value="ps4">PS4</option>
                  <option value="missing_cover">Missing Cover</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#1F2937] focus:outline-none focus:border-[#0B2D5B]"
                >
                  <option value="az">A – Z</option>
                  <option value="za">Z – A</option>
                  <option value="priceLow">Price: Low–High</option>
                  <option value="priceHigh">Price: High–Low</option>
                  <option value="custom">Database Order</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setViewAll((v) => !v);
                    setCurrentPage(1);
                  }}
                  className="sm:hidden inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[10px] font-medium uppercase tracking-wider text-[#374151] cursor-pointer"
                >
                  {viewAll ? <Layers className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                  <span>{viewAll ? 'Pages' : 'View All'}</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setViewAll((v) => !v);
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[11px] font-medium uppercase tracking-wider text-[#374151] cursor-pointer"
                >
                  {viewAll ? <Layers className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                  <span>{viewAll ? 'Pages' : 'View All'}</span>
                </button>
                <button
                  type="button"
                  onClick={openAddGame}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Game</span>
                </button>
              </div>
            </div>

            {/* Games Table */}
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
              <div className="px-4 py-2.5 bg-[#F5F4EE] border-b border-[#E5E7EB] flex items-center justify-between text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
                <span>
                  Showing {displayedGames.length} of {filteredGames.length} games
                </span>
                {statusFilter === 'live' && stats.missingCover > 0 && platformFilter === 'all' && (
                  <button
                    type="button"
                    onClick={() => setPlatformFilter('missing_cover')}
                    className="text-rose-700 hover:underline cursor-pointer"
                  >
                    {stats.missingCover} need covers →
                  </button>
                )}
              </div>

              {displayedGames.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#6B7280]">
                  No games match the current filters.
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {displayedGames.map((game) => {
                    const live = isGameAvailable(game);
                    const ps5P = getVariantPrice(game, 'PS5 Primary');
                    const ps5S = getVariantPrice(game, 'PS5 Secondary');
                    const ps4P = getVariantPrice(game, 'PS4 Primary');
                    const ps4S = getVariantPrice(game, 'PS4 Secondary');
                    const mrp = stripDigits(game.officialStorePrice || game.originalPrice);
                    const hasCover = Boolean(game.customCoverUrl && game.customCoverUrl.trim());
                    const hasExactVariants = Boolean(ps5P || ps5S || ps4P || ps4S);

                    return (
                      <div
                        key={`${game.title}-${game.customCoverUrl || ''}`}
                        className={`p-3 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 hover:bg-[#F5F4EE]/60 transition-colors ${
                          !live ? 'opacity-70' : ''
                        }`}
                      >
                        {/* Cover + Title */}
                        <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                          <div className="w-10 h-13 sm:w-11 sm:h-14 rounded-lg border border-[#E5E7EB] bg-[#F5F4EE] overflow-hidden shrink-0 flex items-center justify-center">
                            {hasCover ? (
                              <img
                                src={game.customCoverUrl}
                                alt={game.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-[#9CA3AF]" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="text-sm font-bold text-gray-900 truncate">
                                {game.title}
                              </h3>
                              {!hasCover && live && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-medium uppercase tracking-wider">
                                  No Cover
                                </span>
                              )}
                              {game.genre && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 text-[#0B2D5B] border border-blue-200 font-medium uppercase tracking-wider">
                                  {game.genre}
                                </span>
                              )}
                              {Array.isArray(game.allowedMonths) && game.allowedMonths.length < 3 && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-300 font-medium uppercase tracking-wider">
                                  {game.allowedMonths.length === 1
                                    ? '1M Only'
                                    : game.allowedMonths.map((m) => `${m}M`).join('/')}
                                </span>
                              )}
                            </div>

                            {/* Pricing summary chips */}
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-[11px] text-[#4B5563]">
                              {hasExactVariants ? (
                                <>
                                  {(ps5P || ps5S) && (
                                    <span>
                                      <strong className="text-[#0B2D5B]">PS5:</strong>{' '}
                                      {ps5P ? `P ₹${ps5P}` : ''}
                                      {ps5P && ps5S ? ' · ' : ''}
                                      {ps5S ? `S ₹${ps5S}` : ''}
                                    </span>
                                  )}
                                  {(ps4P || ps4S) && (
                                    <span>
                                      <strong className="text-gray-700">PS4:</strong>{' '}
                                      {ps4P ? `P ₹${ps4P}` : ''}
                                      {ps4P && ps4S ? ' · ' : ''}
                                      {ps4S ? `S ₹${ps4S}` : ''}
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="font-semibold text-gray-700">
                                  {game.rentPrice || game.price || 'No price'}
                                </span>
                              )}
                              {mrp && (
                                <span className="text-[#9CA3AF] line-through">
                                  MRP ₹{parseInt(mrp, 10).toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quick Toggles & Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 shrink-0 pl-0 sm:pl-0 pt-1 sm:pt-0 border-t border-[#E5E7EB]/60 sm:border-t-0">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(game)}
                              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                                live
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                              }`}
                              title={live ? 'Hide from storefront' : 'Show on storefront'}
                            >
                              {live ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                              <span>{live ? 'Live' : 'Hidden'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleHero(game)}
                              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                                game.showInHero
                                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                                  : 'bg-[#F5F4EE] border-[#E5E7EB] text-[#6B7280] hover:text-gray-900'
                              }`}
                              title="Toggle in Homepage Hero Banner"
                            >
                              <Star
                                className="w-3 h-3"
                                fill={game.showInHero ? 'currentColor' : 'none'}
                              />
                              <span className="hidden md:inline">Hero</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1 sm:border-l sm:border-[#E5E7EB] sm:pl-2">
                            <button
                              type="button"
                              onClick={() => openEditGame(game)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 sm:p-2 rounded-lg bg-blue-50 sm:bg-transparent text-[#0B2D5B] sm:text-[#374151] hover:bg-blue-100 sm:hover:bg-[#E5E7EB] text-[10px] font-semibold cursor-pointer transition-colors"
                              title="Edit game"
                            >
                              <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              <span className="sm:hidden">Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePreviewStore(game.title)}
                              className="hidden sm:flex p-2 rounded-lg text-[#374151] hover:bg-[#E5E7EB] cursor-pointer transition-colors"
                              title="Preview game page"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmReq({
                                  message: `Permanently delete "${game.title}"? (Tip: use Hidden instead if you just want it off the store.)`,
                                  onConfirm: () => removeGame(game.title),
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 sm:p-2 rounded-lg bg-red-50 sm:bg-transparent text-red-600 hover:bg-red-100 sm:hover:bg-red-50 text-[10px] font-semibold cursor-pointer transition-colors"
                              title="Delete permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              <span className="sm:hidden">Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {!viewAll && totalPages > 1 && (
                <div className="px-4 py-3 bg-[#F5F4EE] border-t border-[#E5E7EB] flex items-center justify-between">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#FCFBF6] border border-[#E5E7EB] text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <span className="text-xs font-bold text-[#4B5563]">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#FCFBF6] border border-[#E5E7EB] text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= HERO BANNER TAB ================= */}
        {activeTab === 'hero' && (
          <div className="space-y-4">
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">
                  Homepage Hero Carousel ({heroGames.length})
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  These games rotate in the large banner at the top of the homepage.
                </p>
              </div>

              {/* Add game to hero */}
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search a game to feature in Hero..."
                  value={heroAddSearch}
                  onChange={(e) => setHeroAddSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-xs font-medium text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                />
                {heroAddCandidates.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl shadow-xl z-20 max-h-64 overflow-y-auto divide-y divide-[#E5E7EB]">
                    {heroAddCandidates.map((g) => (
                      <button
                        key={g.title}
                        type="button"
                        onClick={() => {
                          handleToggleHero(g);
                          setHeroAddSearch('');
                        }}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F5F4EE] cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={g.customCoverUrl || getGameCoverUrl(g.title)}
                            alt={g.title}
                            className="w-8 h-10 object-cover rounded border border-[#E5E7EB]"
                          />
                          <span className="text-xs font-bold text-gray-900 truncate">
                            {g.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold uppercase text-emerald-700 shrink-0">
                          + Add
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl divide-y divide-[#E5E7EB] overflow-hidden">
              {heroGames.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#6B7280]">
                  No games are currently featured in the Hero banner.
                </div>
              ) : (
                heroGames.map((game, idx) => (
                  <div
                    key={game.title}
                    className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-[#F5F4EE]/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-semibold text-[#6B7280]">
                        {idx + 1}
                      </span>
                      <img
                        src={game.horizontalCoverUrl || game.customCoverUrl || getGameCoverUrl(game.title)}
                        alt={game.title}
                        className="w-20 h-12 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-gray-900 truncate">{game.title}</div>
                        <div className="text-[11px] text-[#6B7280] flex items-center gap-2">
                          <span>{isGameAvailable(game) ? 'Live' : 'Hidden (won’t show)'}</span>
                          {!game.horizontalCoverUrl && (
                            <span className="text-amber-700">• No wide banner set</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveHero(game.title, 'top')}
                        disabled={idx === 0}
                        className="p-2 rounded-lg hover:bg-[#E5E7EB] disabled:opacity-30 cursor-pointer"
                        title="Move to first"
                      >
                        <ArrowUpToLine className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveHero(game.title, 'up')}
                        disabled={idx === 0}
                        className="p-2 rounded-lg hover:bg-[#E5E7EB] disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveHero(game.title, 'down')}
                        disabled={idx === heroGames.length - 1}
                        className="p-2 rounded-lg hover:bg-[#E5E7EB] disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditGame(game)}
                        className="p-2 rounded-lg hover:bg-[#E5E7EB] cursor-pointer"
                        title="Edit banner image"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleHero(game)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove from Hero"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= PS PLUS & SUBSCRIPTIONS TAB ================= */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-5">
            {/* Editable PS Plus Extra & Deluxe Rate Card */}
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-500" />
                    PS Plus Extra &amp; Deluxe Pricing
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Edit any price below and click <strong>Save Prices</strong> to update the live PS Plus page immediately.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetPsPlus}
                    disabled={savingPsPlus}
                    className="px-3.5 py-2 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[#4B5563] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    Reset Default
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePsPlus}
                    disabled={savingPsPlus}
                    className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {savingPsPlus ? 'Saving...' : 'Save Prices'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    { key: 'extra', name: 'PS Plus Extra' },
                    { key: 'deluxe', name: 'PS Plus Deluxe' },
                  ] as const
                ).map((tier) => {
                  const rows: Array<{
                    label: string;
                    f3: keyof PsPlusTierPricing;
                    f12: keyof PsPlusTierPricing;
                    muted?: boolean;
                  }> = [
                    { label: 'PS5 Primary', f3: 'ps5Primary3m', f12: 'ps5Primary12m' },
                    { label: 'PS5 Secondary', f3: 'ps5Secondary3m', f12: 'ps5Secondary12m' },
                    { label: 'PS4 Primary', f3: 'ps4Primary3m', f12: 'ps4Primary12m' },
                    { label: 'Store price', f3: 'storePrice3m', f12: 'storePrice12m', muted: true },
                  ];

                  return (
                    <div
                      key={tier.key}
                      className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-4"
                    >
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0B2D5B] mb-3">
                        {tier.name}
                      </h3>
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-[#6B7280] text-[10px] uppercase border-b border-[#E5E7EB]">
                            <th className="pb-2 text-left">Plan</th>
                            <th className="pb-2 text-right">3 Months (₹)</th>
                            <th className="pb-2 text-right">12 Months (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB]/60 font-semibold text-gray-900">
                          {rows.map((row) => (
                            <tr key={row.label} className={row.muted ? 'text-[#6B7280]' : ''}>
                              <td className="py-2 pr-2">{row.label}</td>
                              <td className="py-2 pl-2 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  value={psPlusDraft[tier.key][row.f3]}
                                  onChange={(e) =>
                                    handlePsPlusFieldChange(tier.key, row.f3, e.target.value)
                                  }
                                  className="w-24 text-right bg-[#FCFBF6] border border-[#E5E7EB] focus:border-[#0B2D5B] rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none"
                                />
                              </td>
                              <td className="py-2 pl-2 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  value={psPlusDraft[tier.key][row.f12]}
                                  onChange={(e) =>
                                    handlePsPlusFieldChange(tier.key, row.f12, e.target.value)
                                  }
                                  className="w-24 text-right bg-[#FCFBF6] border border-[#E5E7EB] focus:border-[#0B2D5B] rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none"
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Other Subscriptions CRUD */}
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-5">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
                  <Repeat className="w-4 h-4 text-emerald-600" />
                  Other Subscriptions ({subscriptions.length})
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Optional extra plans shown in the Other Subscriptions section.
                </p>
              </div>

              <div className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-4 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-900">
                  {editingSubId ? 'Edit Subscription' : 'Add Subscription'}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Subscription Name"
                    value={subFormData.name}
                    onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })}
                    className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                  />
                  <input
                    type="text"
                    placeholder="Badge (optional, e.g. Popular)"
                    value={subFormData.badge}
                    onChange={(e) => setSubFormData({ ...subFormData, badge: e.target.value })}
                    className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                  />
                  <input
                    type="text"
                    placeholder="Logo URL (optional)"
                    value={subFormData.logoUrl}
                    onChange={(e) => setSubFormData({ ...subFormData, logoUrl: e.target.value })}
                    className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                  />
                  <input
                    type="text"
                    placeholder="Short Description"
                    value={subFormData.description}
                    onChange={(e) => setSubFormData({ ...subFormData, description: e.target.value })}
                    className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                      Pricing Options
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSubFormData({
                          ...subFormData,
                          pricing: [...subFormData.pricing, { duration: '', price: '', originalPrice: '' }],
                        })
                      }
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      + Add Option
                    </button>
                  </div>
                  {subFormData.pricing.map((p, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Duration (e.g. 3 Months)"
                        value={p.duration}
                        onChange={(e) => {
                          const next = [...subFormData.pricing];
                          next[idx] = { ...next[idx], duration: e.target.value };
                          setSubFormData({ ...subFormData, pricing: next });
                        }}
                        className="flex-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Price (e.g. 999Rs)"
                        value={p.price}
                        onChange={(e) => {
                          const next = [...subFormData.pricing];
                          next[idx] = { ...next[idx], price: e.target.value };
                          setSubFormData({ ...subFormData, pricing: next });
                        }}
                        className="flex-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSubFormData({
                            ...subFormData,
                            pricing: subFormData.pricing.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <textarea
                  placeholder="Features (one per line)"
                  value={subFormData.details}
                  onChange={(e) => setSubFormData({ ...subFormData, details: e.target.value })}
                  className="w-full bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3.5 py-2 text-xs h-20 focus:outline-none focus:border-[#0B2D5B]"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveSubscription}
                    className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {editingSubId ? 'Update Subscription' : 'Save Subscription'}
                  </button>
                  {editingSubId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSubId(null);
                        setSubFormData(defaultSub);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#E5E7EB] text-gray-900 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {subscriptions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-4 flex justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-gray-900 truncate">{sub.name}</div>
                        <div className="text-[11px] text-[#6B7280] mt-1">
                          {(sub.pricing || []).map((p) => `${p.duration}: ${p.price}`).join(' · ')}
                        </div>
                      </div>
                      <div className="flex items-start gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSubId(sub.id);
                            setSubFormData({
                              name: sub.name || '',
                              logoUrl: sub.logoUrl || '',
                              bannerUrl: sub.bannerUrl || '',
                              themeColor: sub.themeColor || '#10b981',
                              badge: sub.badge || '',
                              description: sub.description || '',
                              pricing: Array.isArray(sub.pricing) && sub.pricing.length
                                ? sub.pricing.map((p) => ({
                                    duration: p.duration || '',
                                    price: p.price || '',
                                    originalPrice: p.originalPrice || '',
                                  }))
                                : [{ duration: '', price: '', originalPrice: '' }],
                              details: (sub.details || sub.features || []).join('\n'),
                            });
                          }}
                          className="p-2 text-[#374151] hover:bg-[#E5E7EB] rounded-lg cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmReq({
                              message: `Delete "${sub.name}"?`,
                              onConfirm: () => removeSubscription(sub.id),
                            })
                          }
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= REVIEWS & PROOFS TAB ================= */}
        {activeTab === 'proofs' && (
          <div className="space-y-4">
            {/* Sub-tab Switcher */}
            <div className="flex items-center gap-2 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-2 w-fit">
              <button
                type="button"
                onClick={() => setProofSubTab('reviews')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  proofSubTab === 'reviews'
                    ? 'bg-[#0B2D5B] text-white'
                    : 'text-[#4B5563] hover:bg-[#E5E7EB]/60'
                }`}
              >
                Visitor Reviews ({reviews.length})
              </button>
              <button
                type="button"
                onClick={() => setProofSubTab('proofs')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  proofSubTab === 'proofs'
                    ? 'bg-[#0B2D5B] text-white'
                    : 'text-[#4B5563] hover:bg-[#E5E7EB]/60'
                }`}
              >
                Our Proof Photos ({proofs.length})
              </button>
            </div>

            {proofSubTab === 'reviews' && (
              <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">
                    Visitor Reviews ({reviews.length})
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    Real customer reviews submitted on your Reviews &amp; Proofs page (sample demo reviews are not listed here).
                  </p>
                </div>

                {reviews.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#6B7280] bg-[#F5F4EE] rounded-xl border border-dashed border-[#D1D5DB]">
                    No visitor reviews submitted yet.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-[#FCFBF6]"
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {rev.photoUrl && (
                            <a
                              href={rev.photoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="w-16 h-16 rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#F5F4EE] shrink-0"
                              title="Open full photo"
                            >
                              <img
                                src={rev.photoUrl}
                                alt={`Review by ${rev.name}`}
                                className="w-full h-full object-cover"
                              />
                            </a>
                          )}
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-gray-900">{rev.name}</span>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3.5 h-3.5 ${
                                      s <= rev.rating ? 'text-amber-400' : 'text-gray-300'
                                    }`}
                                    fill={s <= rev.rating ? 'currentColor' : 'none'}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] text-[#6B7280]">
                                {new Date(rev.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs text-[#374151] leading-relaxed whitespace-pre-wrap">
                              {rev.comment}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 cursor-pointer self-end sm:self-start shrink-0"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {proofSubTab === 'proofs' && (
              <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">
                      Our Delivery Proof Photos ({proofs.length})
                    </h2>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Upload WhatsApp delivery screenshots (auto-compressed before saving to Supabase).
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{isUploadingProof ? 'Compressing & Uploading...' : 'Upload Screenshot'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingProof}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleProofUpload(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {proofs.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#6B7280] bg-[#F5F4EE] rounded-xl border border-dashed border-[#D1D5DB]">
                    No proofs uploaded yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {proofs.map((url) => (
                      <div
                        key={url}
                        className="relative group rounded-xl overflow-hidden border border-[#E5E7EB] aspect-[3/4] bg-[#F5F4EE]"
                      >
                        <img src={url} alt="Delivery proof" className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg bg-white text-gray-900 hover:bg-gray-100"
                            title="Open full image"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteProof(url)}
                            className="p-2 rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                            title="Delete proof"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= RENT TRACKER TAB ================= */}
        {activeTab === 'rents' && (
          <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#0B2D5B]" />
                  Rent Tracker
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Track rented accounts, return dates, and send WhatsApp reminders.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRentFormData(defaultRent);
                  setShowRentModal(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>New Rent</span>
              </button>
            </div>

            <div className="flex gap-1.5">
              {(['active', 'done', 'all'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRentFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-medium uppercase tracking-wider border cursor-pointer ${
                    rentFilter === f
                      ? 'bg-[#0B2D5B] text-white border-[#0B2D5B]'
                      : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {filteredRents.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#6B7280] bg-[#F5F4EE] rounded-xl border border-dashed border-[#D1D5DB]">
                No {rentFilter === 'all' ? '' : rentFilter} rent records yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
                {filteredRents.map((rent) => {
                  const isDone = String(rent.status || '').toUpperCase() === 'DONE';
                  const isOver = (rent.items || []).some((it: any) => {
                    const d = calculateRemainingDays(it, rent.created_at);
                    return d !== null && d <= 0;
                  });
                  const waText = isOver
                    ? `Hi ${rent.customerName}, your game rent period is over. Please share the return video or renew.`
                    : `Hi ${rent.customerName}, checking in on your Gamers Paradise rental.`;
                  return (
                    <div
                      key={rent.id}
                      className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FCFBF6]"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-gray-900">
                            {rent.customerName}
                          </span>
                          <span className="text-xs text-[#6B7280]">{rent.mobileNumber}</span>
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${
                              isDone
                                ? 'bg-gray-200 text-gray-700'
                                : isOver
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {isDone ? 'Completed' : isOver ? 'Overdue' : 'Active'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-[#4B5563]">
                          {(rent.items || []).map((it: any, i: number) => {
                            const rem = calculateRemainingDays(it, rent.created_at);
                            return (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-[#F5F4EE] border border-[#E5E7EB]"
                              >
                                {it.title}
                                {rem !== null && !isDone ? ` (${rem <= 0 ? 'Due' : `${rem}d left`})` : ''}
                              </span>
                            );
                          })}
                          {rent.totalAmount ? (
                            <span className="font-bold text-gray-900">₹{rent.totalAmount}</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isDone && (
                          <>
                            <a
                              href={`https://wa.me/${rent.mobileNumber}?text=${encodeURIComponent(waText)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              title="Send WhatsApp reminder"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => markRentDone(rent.id)}
                              className="p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 cursor-pointer"
                              title="Mark returned / completed"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteRent(rent.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ================= TABBED EDIT / ADD GAME MODAL ================= */}
      <AnimatePresence>
        {showGameModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGameModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              className="relative z-10 w-full max-w-2xl max-h-[88dvh] sm:max-h-[90vh] bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Sticky Header */}
              <div className="bg-[#FCFBF6] border-b border-[#E5E7EB] px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between shrink-0">
                <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#0B2D5B] flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4" />
                  <span>{editingTitle ? 'Edit Game' : 'Add Game'}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowGameModal(false)}
                  className="p-1.5 rounded-lg hover:bg-[#E5E7EB] text-[#4B5563] cursor-pointer"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Clean Sub-Tabs (Info | Pricing | Media | About) */}
              <div className="px-3 sm:px-5 py-2 bg-[#FCFBF6] border-b border-[#E5E7EB] shrink-0">
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F4EE] rounded-xl border border-[#E5E7EB]">
                  {(
                    [
                      { id: 'info', label: 'Info' },
                      { id: 'pricing', label: 'Pricing' },
                      { id: 'media', label: 'Media' },
                      { id: 'about', label: 'About' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setGameModalTab(t.id)}
                      className={`py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                        gameModalTab === t.id
                          ? 'bg-white text-[#0B2D5B] shadow-xs border border-[#E5E7EB]'
                          : 'text-[#6B7280] hover:text-gray-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSaveGame} className="flex flex-col flex-1 min-h-0">
                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                  {/* ---- INFO TAB ---- */}
                  {gameModalTab === 'info' && (
                    <div className="space-y-3.5 sm:space-y-4">
                      {/* Compact Cover Row */}
                      <div className="flex items-center gap-3 p-2.5 bg-[#F5F4EE] rounded-xl border border-[#E5E7EB]">
                        <div className="w-14 h-18 sm:w-16 sm:h-20 rounded-lg border border-[#E5E7EB] bg-[#FCFBF6] overflow-hidden flex items-center justify-center shrink-0">
                          {formData.customCoverUrl ? (
                            <img
                              src={formData.customCoverUrl}
                              alt="Cover preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-[#9CA3AF]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FCFBF6] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-900 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isUploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={isUploadingCover}
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleCoverUpload(f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <p className="text-[10px] text-[#6B7280] truncate">
                            Or edit Cover/Banner URLs in the <strong>Media</strong> tab.
                          </p>
                        </div>
                      </div>

                      {/* Title + Steam Auto-Fill */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                          Game Title *
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="flex-1 bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                          />
                          <button
                            type="button"
                            onClick={() => searchSteam(formData.title)}
                            disabled={isSearchingSteam}
                            className="px-3 py-2 rounded-xl bg-[#0B2D5B] hover:bg-[#0B2D5B]/90 text-white text-[10px] sm:text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 shrink-0 inline-flex items-center gap-1"
                            title="Auto-fill cover, screenshots & description from Steam"
                          >
                            <Search className="w-3.5 h-3.5" />
                            <span>{isSearchingSteam ? '...' : 'Auto-fill'}</span>
                          </button>
                        </div>
                        {steamResults.length > 0 && (
                          <div className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-1.5 max-h-40 overflow-y-auto space-y-1 mt-1.5">
                            <div className="flex justify-between items-center px-2 py-0.5 text-[10px] font-medium uppercase text-[#6B7280]">
                              <span>Pick match</span>
                              <button
                                type="button"
                                onClick={() => setSteamResults([])}
                                className="cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {steamResults.map((g) => (
                              <button
                                key={g.steam_app_id}
                                type="button"
                                onClick={() => selectSteamGame(g.steam_app_id)}
                                className="w-full flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#FCFBF6] text-left cursor-pointer"
                              >
                                <img
                                  src={g.cover_image_url}
                                  alt={g.title}
                                  className="w-7 h-9 object-cover rounded"
                                />
                                <span className="text-xs font-semibold text-gray-900 truncate">
                                  {g.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Visibility & Platform Switches */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                            formData.isAvailable
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'bg-amber-50 border-amber-300 text-amber-800'
                          }`}
                        >
                          {formData.isAvailable ? '● Live' : '○ Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, showInHero: !formData.showInHero })}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                            formData.showInHero
                              ? 'bg-amber-100 border-amber-300 text-amber-900'
                              : 'bg-[#F5F4EE] border-[#E5E7EB] text-[#6B7280]'
                          }`}
                        >
                          {formData.showInHero ? '★ Hero' : '☆ Hero'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, hasPS5: !formData.hasPS5 })}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                            formData.hasPS5
                              ? 'bg-[#0B2D5B] border-[#0B2D5B] text-white'
                              : 'bg-[#F5F4EE] border-[#E5E7EB] text-[#6B7280]'
                          }`}
                        >
                          PS5
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, hasPS4: !formData.hasPS4 })}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                            formData.hasPS4
                              ? 'bg-gray-900 border-gray-900 text-white'
                              : 'bg-[#F5F4EE] border-[#E5E7EB] text-[#6B7280]'
                          }`}
                        >
                          PS4
                        </button>
                      </div>

                      {/* Genre Selector (Multi-pick pills + Saved Custom Genres) */}
                      <div className="space-y-2 pt-1 border-t border-[#E5E7EB]">
                        <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                          Genre
                        </label>
                        <input
                          type="text"
                          value={formData.genre}
                          onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                          placeholder="e.g. Action-Adventure, Open World"
                          className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={newCustomGenre}
                            onChange={(e) => setNewCustomGenre(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomGenre();
                              }
                            }}
                            placeholder="New custom genre..."
                            maxLength={40}
                            className="flex-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl px-3 py-1.5 text-xs text-gray-900 placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0B2D5B]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddCustomGenre()}
                            disabled={!newCustomGenre.trim()}
                            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0B2D5B] hover:bg-[#0B2D5B]/90 text-white text-[10px] font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-40 shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {allGenreOptions.map(({ label: g, isCustom }) => {
                            const selected = parseGameGenres(formData.genre).some(
                              (item) => item.toLowerCase() === g.toLowerCase()
                            );
                            const isDeletableCustom =
                              isCustom &&
                              customGenres.some((item) => item.toLowerCase() === g.toLowerCase());
                            return (
                              <span
                                key={g}
                                className={`inline-flex items-center rounded-lg border text-[9.5px] sm:text-[10px] font-medium uppercase tracking-wider transition-colors ${
                                  selected
                                    ? 'bg-[#0B2D5B] text-white border-[#0B2D5B]'
                                    : isCustom
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-400'
                                    : 'bg-[#FCFBF6] text-[#4B5563] border-[#E5E7EB] hover:border-[#0B2D5B]/50 hover:text-gray-900'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    const current = parseGameGenres(formData.genre);
                                    const next = selected
                                      ? current.filter((item) => item.toLowerCase() !== g.toLowerCase())
                                      : [...current, g];
                                    setFormData({ ...formData, genre: next.join(', ') });
                                  }}
                                  className="px-2 py-1 cursor-pointer"
                                >
                                  {g}
                                </button>
                                {isDeletableCustom && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCustomGenre(g)}
                                    title={`Delete saved custom genre "${g}"`}
                                    className={`pr-1.5 pl-0.5 py-1 cursor-pointer ${
                                      selected
                                        ? 'text-white/75 hover:text-white'
                                        : 'text-emerald-700/70 hover:text-red-600'
                                    }`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ---- PRICING TAB ---- */}
                  {gameModalTab === 'pricing' && (
                    <div className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-3.5 sm:p-4 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-widest text-[#0B2D5B]">
                            Rental Pricing (₹)
                          </div>
                          <p className="text-[10px] text-[#6B7280] mt-0.5">
                            Leave 2M/3M blank to auto-calculate (×2 / ×3), or toggle them off.
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[9px] font-semibold uppercase tracking-wider text-[#6B7280]">
                            Show:
                          </span>
                          <span className="px-2 py-1 rounded-lg text-[10px] font-semibold uppercase bg-[#0B2D5B] text-white border border-[#0B2D5B] opacity-85">
                            1M
                          </span>
                          {([2, 3] as const).map((m) => {
                            const enabled = formData.allowedMonths.includes(m);
                            return (
                              <button
                                key={m}
                                type="button"
                                onClick={() => {
                                  const next = enabled
                                    ? formData.allowedMonths.filter((x) => x !== m)
                                    : [...formData.allowedMonths, m].sort((a, b) => a - b);
                                  setFormData({ ...formData, allowedMonths: next.includes(1) ? next : [1, ...next] });
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold uppercase border transition-colors cursor-pointer ${
                                  enabled
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                    : 'bg-[#FCFBF6] text-[#9CA3AF] border-[#E5E7EB] line-through hover:text-gray-700'
                                }`}
                                title={enabled ? `Hide ${m} Months option` : `Show ${m} Months option`}
                              >
                                {enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                <span>{m}M</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {(
                          [
                            formData.hasPS5 ? { label: 'PS5 Primary', f1: 'ps5Primary', f2: 'ps5Primary2m', f3: 'ps5Primary3m' } : null,
                            formData.hasPS5 ? { label: 'PS5 Secondary', f1: 'ps5Secondary', f2: 'ps5Secondary2m', f3: 'ps5Secondary3m' } : null,
                            formData.hasPS4 ? { label: 'PS4 Primary', f1: 'ps4Primary', f2: 'ps4Primary2m', f3: 'ps4Primary3m' } : null,
                            formData.hasPS4 ? { label: 'PS4 Secondary', f1: 'ps4Secondary', f2: 'ps4Secondary2m', f3: 'ps4Secondary3m' } : null,
                          ].filter(Boolean) as Array<{
                            label: string;
                            f1: keyof GameFormState;
                            f2: keyof GameFormState;
                            f3: keyof GameFormState;
                          }>
                        ).map((row) => {
                          const show2m = formData.allowedMonths.includes(2);
                          const show3m = formData.allowedMonths.includes(3);
                          return (
                            <div key={row.label} className="space-y-1">
                              <div className="text-[11px] font-semibold text-gray-900">{row.label}</div>
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[9px] font-medium uppercase text-[#6B7280] mb-0.5">
                                    1 Mo (₹)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={formData[row.f1] as string}
                                    onChange={(e) => setFormData({ ...formData, [row.f1]: e.target.value })}
                                    placeholder="1M"
                                    className="w-full bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                                  />
                                </div>
                                <div className={show2m ? '' : 'opacity-45'}>
                                  <label className="block text-[9px] font-medium uppercase text-[#6B7280] mb-0.5">
                                    2 Mos (₹)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    disabled={!show2m}
                                    value={formData[row.f2] as string}
                                    onChange={(e) => setFormData({ ...formData, [row.f2]: e.target.value })}
                                    placeholder={show2m ? 'Auto' : 'Hidden'}
                                    className="w-full bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B] disabled:cursor-not-allowed"
                                  />
                                </div>
                                <div className={show3m ? '' : 'opacity-45'}>
                                  <label className="block text-[9px] font-medium uppercase text-[#6B7280] mb-0.5">
                                    3 Mos (₹)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    disabled={!show3m}
                                    value={formData[row.f3] as string}
                                    onChange={(e) => setFormData({ ...formData, [row.f3]: e.target.value })}
                                    placeholder={show3m ? 'Auto' : 'Hidden'}
                                    className="w-full bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-2.5 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B] disabled:cursor-not-allowed"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {!formData.hasPS5 && !formData.hasPS4 && (
                          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                            Enable PS5 or PS4 in the <strong>Info</strong> tab to set pricing.
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#E5E7EB]">
                        <label className="block text-[10px] font-medium uppercase text-[#6B7280] mb-1">
                          Store price (₹ — crossed-out reference price)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.mrp}
                          onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                          placeholder="e.g. 3999"
                          className="w-full bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                        />
                      </div>
                    </div>
                  )}

                  {/* ---- MEDIA TAB ---- */}
                  {gameModalTab === 'media' && (
                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                          Cover Image URL
                        </label>
                        <input
                          type="text"
                          value={formData.customCoverUrl}
                          onChange={(e) => setFormData({ ...formData, customCoverUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                          Wide Hero Banner URL
                        </label>
                        <input
                          type="text"
                          value={formData.horizontalCoverUrl}
                          onChange={(e) =>
                            setFormData({ ...formData, horizontalCoverUrl: e.target.value })
                          }
                          placeholder="Optional horizontal image"
                          className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                          Trailer URL (YouTube or MP4)
                        </label>
                        <input
                          type="text"
                          value={formData.trailer}
                          onChange={(e) => setFormData({ ...formData, trailer: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                            Gallery Screenshots ({formData.screenshots.length})
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, screenshots: [...formData.screenshots, ''] })
                            }
                            className="text-[11px] font-semibold text-[#0B2D5B] hover:underline cursor-pointer"
                          >
                            + Add URL
                          </button>
                        </div>
                        {formData.screenshots.map((url, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              type="text"
                              value={url}
                              onChange={(e) => {
                                const next = [...formData.screenshots];
                                next[idx] = e.target.value;
                                setFormData({ ...formData, screenshots: next });
                              }}
                              placeholder="https://..."
                              className="flex-1 bg-[#F5F4EE] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs text-gray-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  screenshots: formData.screenshots.filter((_, i) => i !== idx),
                                })
                              }
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {formData.screenshots.length === 0 && (
                          <p className="text-[11px] text-[#9CA3AF]">
                            No custom screenshots yet. Use Steam Auto-fill on the Info tab or add URLs manually.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ---- ABOUT TAB ---- */}
                  {gameModalTab === 'about' && (
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                        About This Game
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={8}
                        placeholder="Short summary of the game (HTML supported)..."
                        className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#0B2D5B]"
                      />
                    </div>
                  )}
                </div>

                {/* Sticky Footer Save Bar */}
                <div className="bg-[#FCFBF6] border-t border-[#E5E7EB] px-4 py-3 sm:px-5 flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowGameModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-semibold text-[#4B5563] hover:bg-[#E5E7EB] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingGame}
                    className="px-5 py-2 rounded-xl bg-[#0B2D5B] hover:bg-[#0B2D5B]/90 text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {isSavingGame ? 'Saving...' : editingTitle ? 'Save Game' : 'Add Game'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= NEW RENT MODAL ================= */}
      <AnimatePresence>
        {showRentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRentModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">
                  New Rent Record
                </h2>
                <button
                  type="button"
                  onClick={() => setShowRentModal(false)}
                  className="p-1.5 rounded-lg hover:bg-[#E5E7EB] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveRent} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Customer Name"
                    value={rentFormData.customerName}
                    onChange={(e) =>
                      setRentFormData({ ...rentFormData, customerName: e.target.value })
                    }
                    className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2.5 text-xs text-gray-900"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Mobile (e.g. 919876543210)"
                    value={rentFormData.mobileNumber}
                    onChange={(e) =>
                      setRentFormData({
                        ...rentFormData,
                        mobileNumber: e.target.value.replace(/[^0-9]/g, ''),
                      })
                    }
                    className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2.5 text-xs text-gray-900"
                  />
                </div>
                <input
                  type="number"
                  required
                  placeholder="Total Amount (₹)"
                  value={rentFormData.totalAmount}
                  onChange={(e) =>
                    setRentFormData({ ...rentFormData, totalAmount: e.target.value })
                  }
                  className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2.5 text-xs text-gray-900"
                />

                <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[#6B7280]">
                      Rented Games
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRentFormData({
                          ...rentFormData,
                          items: [...rentFormData.items, { title: '', startDate: '', endDate: '' }],
                        })
                      }
                      className="text-[11px] font-bold text-[#0B2D5B] hover:underline cursor-pointer"
                    >
                      + Add Game
                    </button>
                  </div>
                  {rentFormData.items.map((item, idx) => (
                    <div key={idx} className="space-y-1.5 bg-[#F5F4EE] p-2.5 rounded-xl border border-[#E5E7EB]">
                      <div className="relative flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Game Title"
                          value={item.title}
                          onFocus={() => setActiveRentSearchIdx(idx)}
                          onBlur={() => setTimeout(() => setActiveRentSearchIdx(null), 180)}
                          onChange={(e) => {
                            const next = [...rentFormData.items];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setRentFormData({ ...rentFormData, items: next });
                          }}
                          className="flex-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-3 py-2 text-xs"
                        />
                        {rentFormData.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setRentFormData({
                                ...rentFormData,
                                items: rentFormData.items.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {activeRentSearchIdx === idx && item.title.trim().length > 0 && (
                          <div className="absolute left-0 right-0 top-full mt-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg shadow-xl max-h-40 overflow-y-auto z-30">
                            {catalog
                              .filter((g) => g.title.toLowerCase().includes(item.title.toLowerCase()))
                              .sort((a, b) => Number(isGameAvailable(b)) - Number(isGameAvailable(a)))
                              .slice(0, 8)
                              .map((g) => (
                                <button
                                  key={g.title}
                                  type="button"
                                  onClick={() => {
                                    const next = [...rentFormData.items];
                                    next[idx] = { ...next[idx], title: g.title };
                                    setRentFormData({ ...rentFormData, items: next });
                                    setActiveRentSearchIdx(null);
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs hover:bg-[#F5F4EE] cursor-pointer"
                                >
                                  {g.title}
                                </button>
                              ))}
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          required
                          value={item.startDate}
                          onChange={(e) => {
                            const next = [...rentFormData.items];
                            next[idx] = { ...next[idx], startDate: e.target.value };
                            setRentFormData({ ...rentFormData, items: next });
                          }}
                          className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="date"
                          required
                          value={item.endDate}
                          onChange={(e) => {
                            const next = [...rentFormData.items];
                            next[idx] = { ...next[idx], endDate: e.target.value };
                            setRentFormData({ ...rentFormData, items: next });
                          }}
                          className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Save Rent Record
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= MOBILE BOTTOM NAVIGATION BAR (< md) ================= */}
      <nav
        aria-label="Admin navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FCFBF6]/98 backdrop-blur-lg border-t border-[#E5E7EB] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-[#0B2D5B]' : 'text-[#6B7280]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  {item.badge !== undefined && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-semibold flex items-center justify-center leading-none border border-[#FCFBF6] ${
                        active
                          ? 'bg-[#0B2D5B] text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[9.5px] leading-tight truncate max-w-full ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
                {active && (
                  <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-[#0B2D5B]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
