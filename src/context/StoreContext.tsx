import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { gamesList as defaultGamesList, MASTER_CATALOG } from '../data/games';
import { getGameCoverUrl } from '../utils/image';
import { apiFetch } from '../utils/api';
import {
  DEFAULT_PS_PLUS_DATA,
  PsPlusSheetData,
  SheetGameAvailability,
  fetchLiveSheetCsv,
  findSheetAvailability,
  normalizeFuzzyGameKey,
  normalizeGameKey,
  parseGoogleSheetCsv,
  stripPlatformSuffix,
} from '../utils/sheetAvailability';

export type GameVariant = {
  name: string;
  price: string;
  originalPrice?: string;
};

export type Game = {
  title: string;
  price: string;
  categories?: string[];
  description?: string;
  originalPrice?: string;
  officialStorePrice?: string;
  customTags?: string[];
  tagColors?: Record<string, string>;
  onSale?: boolean;
  customCoverUrl?: string;
  horizontalCoverUrl?: string;
  showInHero?: boolean;
  isFeaturedPromo?: boolean;
  isPlayerReview?: boolean;
  trailer?: string;
  releaseDate?: string;
  genre?: string;
  isRentable?: boolean;
  rentPrice?: string;
  rentPeriod?: string;
  allowedMonths?: number[];
  variants?: GameVariant[];
  screenshots?: string[];
  sysReqMinimum?: string;
  sysReqRecommended?: string;
  isFromSheet?: boolean;
  isAvailable?: boolean;
};

export const isGameAvailable = (game: Game): boolean => game.isAvailable !== false;

export const isPlayStationPlatform = (filter?: string): boolean => {
  if (!filter) return false;
  const f = filter.toUpperCase();
  return f === 'PS' || f === 'PS5' || f === 'PS4';
};

export const matchesPlatform = (categories?: string[], platformFilter?: string): boolean => {
  if (!platformFilter || platformFilter === 'All') return true;
  if (!categories || categories.length === 0) return false;
  
  const pf = platformFilter.toUpperCase();
  return categories.some(cat => {
    const c = String(cat).toUpperCase();
    if (pf === 'PS' || pf === 'PS5' || pf === 'PS4') {
      return c.includes('PS');
    }
    if (pf === 'PC') {
      return c === 'PC' || c === 'STEAM';
    }
    return c === pf;
  });
};

export type Collection = {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  banner: string;
  customBannerUrl?: string;
};

export type BundleDiscount = {
  minGames: number;
  discountPercentage: number;
};

export type SubscriptionPricing = { duration: string; price: string; originalPrice?: string };
export type Subscription = {
  id: string;
  name: string;
  logoUrl: string;
  bannerUrl?: string;
  themeColor?: string;
  badge?: string;
  description?: string;
  pricing: SubscriptionPricing[];
  details: string[];
};

export type CartItem = Game & { purchaseType?: 'permanent' | 'rent' };
export type ToastType = 'success' | 'error' | 'info';
export type ToastMessage = { id: number; message: string; type: ToastType };
export type ConfirmRequest = { message: string; onConfirm: () => void };

type StoreContextType = {
  collections: Collection[];
  updateCollection: (id: string, updatedCollection: Collection) => void;
  addCollection: (collection: Collection) => void;
  removeCollection: (id: string) => void;
  bundleDiscounts: BundleDiscount[];
  updateBundleDiscounts: (discounts: BundleDiscount[]) => void;
  subscriptions: Subscription[];
  addSubscription: (sub: Subscription) => void;
  updateSubscription: (id: string, updatedSub: Subscription) => void;
  removeSubscription: (id: string) => void;
  reorderSubscriptions: (reorderedSubs: Subscription[]) => void;
  cart: CartItem[];
  addToCart: (game: Game, purchaseType?: 'permanent' | 'rent') => void;
  removeFromCart: (title: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  playingTrailerUrl: string | null;
  setPlayingTrailerUrl: (url: string | null) => void;
  platformFilter: string;
  setPlatformFilter: (platform: string) => void;
  catalogLoaded: boolean;
  subscriptionsLoaded: boolean;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  showAdminLogin: boolean;
  setShowAdminLogin: (show: boolean) => void;
  catalog: Game[];
  heroOrder: string[];
  setHeroOrder: (order: string[]) => void;
  updateGame: (oldTitle: string, updatedGame: Game) => void;
  addGame: (game: Game) => void;
  removeGame: (title: string) => void;
  reorderCatalog: (reorderedGames: Game[]) => void;
  resetCatalog: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (id: number) => void;
  confirmReq: ConfirmRequest | null;
  setConfirmReq: (req: ConfirmRequest | null) => void;
  globalTagColors: Record<string, string>;
  updateGlobalTagColors: (colors: Record<string, string>) => void;
  customGenres: string[];
  saveCustomGenres: (genres: string[]) => Promise<void>;
  sheetGames: SheetGameAvailability[];
  sheetGamesByKey: Record<string, SheetGameAvailability>;
  psPlusData: PsPlusSheetData;
  updatePsPlusData: (data: PsPlusSheetData) => Promise<boolean>;
  sheetLoaded: boolean;
  sheetRefreshing: boolean;
  sheetLastUpdated: string | null;
  refreshSheetAvailability: () => Promise<void>;
  mergedShopGames: Game[];
  shopOffersOnly: boolean;
  setShopOffersOnly: (offersOnly: boolean) => void;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const safeSetLocalStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    if (key === 'amin_game_catalog') {
      try { localStorage.removeItem(key); } catch {}
    }
  }
};

// FIXED: Dynamically load the API URL from Vercel Environment Variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://gamers-paradise-umzl.onrender.com';

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { const saved = localStorage.getItem('gaming_cart'); return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  const [catalog, setCatalog] = useState<Game[]>(() => {
    try {
      const savedCatalog = localStorage.getItem('amin_game_catalog');
      if (savedCatalog) {
        const parsed = JSON.parse(savedCatalog);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return defaultGamesList;
  });

  const [heroOrder, setHeroOrderState] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('amin_hero_order');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const setHeroOrder = async (order: string[]) => {
    setHeroOrderState(order);
    localStorage.setItem('amin_hero_order', JSON.stringify(order));
    try {
      await fetch(`${API_BASE_URL}/api/products/hero-order`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
    } catch(err) {
      console.warn("Could not save hero order to backend");
    }
  };

  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [subscriptionsLoaded, setSubscriptionsLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => { setCatalogLoaded(true); setSubscriptionsLoaded(true); }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const [isAdmin, setIsAdmin] = useState(() => {
    try { return localStorage.getItem('gaming_admin') === 'true'; } catch { return false; }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const defaultCollections: Collection[] = [
    { id: 'spiderman', title: 'Spider-Man Franchise', description: 'Swing through the city...', keywords: ['Spider-Man'], banner: 'spider-man-miles-morales.jpg', customBannerUrl: '/assets/images/spider-man-miles-morales.jpg' },
    { id: 'tlou', title: 'The Last of Us Series', description: 'Experience the emotional storytelling...', keywords: ['The Last of Us'], banner: 'the-last-of-us-part-i.jpg', customBannerUrl: '/assets/images/the-last-of-us-part-i.jpg' },
    { id: 'assassinscreed', title: 'Assassin\'s Creed Collection', description: 'Explore history...', keywords: ['Assassin\'s Creed', 'Assassins Creed', 'Assassin s Creed'], banner: 'assassins-creed-shadows.jpg', customBannerUrl: '/assets/images/assassins-creed-shadows.jpg' },
    { id: 'soulslike', title: 'Soulslike & RPGs', description: 'Challenge yourself...', keywords: ['Elden Ring', 'Black Myth Wukong', 'Ghost of Tsushima'], banner: 'elden-ring-shadow-of-the-erdtree.jpg', customBannerUrl: '/assets/images/black-myth-wukong.jpg' }
  ];

  const [collections, setCollections] = useState<Collection[]>(() => {
    try {
      const saved = localStorage.getItem('amin_game_collections');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return defaultCollections;
  });

  const [bundleDiscounts, setBundleDiscounts] = useState<BundleDiscount[]>(() => {
    try {
      const saved = localStorage.getItem('amin_game_bundle_discounts');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { minGames: 3, discountPercentage: 10 },
      { minGames: 5, discountPercentage: 20 }
    ];
  });

  useEffect(() => {
    const fetchBundleDiscounts = async () => {
      try {
        const response = await apiFetch('/api/bundle-discounts');
        if (response.ok) {
          const data = await response.json();
          setBundleDiscounts(data);
          localStorage.setItem('amin_game_bundle_discounts', JSON.stringify(data));
        }
      } catch (err) {
        console.error('Failed to fetch bundle discounts:', err);
      }
    };
    fetchBundleDiscounts();
  }, []);

  const [globalTagColors, setGlobalTagColors] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('amin_global_tag_colors');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { 'DELUXE EDITION': '#22d3ee' };
  });

  useEffect(() => {
    const fetchGlobalTagColors = async () => {
      try {
        const response = await apiFetch('/api/settings/global-tag-colors');
        if (response.ok) {
          const data = await response.json();
          if (Object.keys(data).length > 0) {
            setGlobalTagColors(data);
            localStorage.setItem('amin_global_tag_colors', JSON.stringify(data));
          }
        }
      } catch (err) {
        console.error('Failed to fetch global tag colors:', err);
      }
    };
    fetchGlobalTagColors();
  }, []);

  const updateBundleDiscounts = async (discounts: BundleDiscount[]) => {
    setBundleDiscounts(discounts);
    localStorage.setItem('amin_game_bundle_discounts', JSON.stringify(discounts));
    try {
      await fetch(`${API_BASE_URL}/api/bundle-discounts`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discounts)
      });
    } catch (err) {
      console.error('Failed to update bundle discounts:', err);
    }
  };

  const updateGlobalTagColors = async (colors: Record<string, string>) => {
    setGlobalTagColors(colors);
    localStorage.setItem('amin_global_tag_colors', JSON.stringify(colors));
    try {
      await fetch(`${API_BASE_URL}/api/settings/global-tag-colors`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(colors)
      });
    } catch (err) {
      console.error('Failed to update global tag colors:', err);
    }
  };

  const [customGenres, setCustomGenres] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('amin_custom_genres');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    const fetchCustomGenres = async () => {
      try {
        const response = await apiFetch('/api/settings/genres');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setCustomGenres(data);
            safeSetLocalStorage('amin_custom_genres', JSON.stringify(data));
          }
        }
      } catch (err) {
        console.error('Failed to fetch custom genres:', err);
      }
    };
    fetchCustomGenres();
  }, []);

  const saveCustomGenres = async (nextGenres: string[]) => {
    const seen = new Set<string>();
    const cleaned = nextGenres
      .map((g) => g.trim())
      .filter((g) => {
        if (!g) return false;
        const key = g.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    setCustomGenres(cleaned);
    safeSetLocalStorage('amin_custom_genres', JSON.stringify(cleaned));
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/genres`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genres: cleaned }),
      });
      if (!res.ok) {
        showToast('Saved locally — restart backend to sync custom genres', 'info');
      }
    } catch {
      showToast('Could not sync custom genres to server', 'error');
    }
  };

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  // Fetch Subscriptions from Backend
  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const response = await apiFetch('/api/subscriptions');
        if (response.ok) {
          const data = await response.json();
          try {
            const orderRes = await apiFetch('/api/subscriptions/order');
            if (orderRes.ok) {
              const orderIds = await orderRes.json();
              if (Array.isArray(orderIds) && orderIds.length > 0) {
                data.sort((a: any, b: any) => {
                  const idxA = orderIds.indexOf(a.id);
                  const idxB = orderIds.indexOf(b.id);
                  if (idxA === -1 && idxB === -1) return 0;
                  if (idxA === -1) return 1;
                  if (idxB === -1) return -1;
                  return idxA - idxB;
                });
              }
            }
          } catch(e) {}
          setSubscriptions(data);
          setSubscriptionsLoaded(true);
        } else {
          // Fallback to local storage if API fails initially
          const saved = localStorage.getItem('amin_subscriptions');
          if (saved) setSubscriptions(JSON.parse(saved));
          setSubscriptionsLoaded(true);
        }
      } catch (err) {
        console.error('Failed to fetch subscriptions:', err);
        const saved = localStorage.getItem('amin_subscriptions');
        if (saved) setSubscriptions(JSON.parse(saved));
        setSubscriptionsLoaded(true);
      }
    };
    fetchSubscriptions();
  }, []);

  const addSubscription = async (sub: Subscription) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub)
      });
      if (!response.ok) throw new Error('Failed to add subscription');
      const inserted = await response.json();
      
      setSubscriptions(prev => {
        const next = [...prev, inserted];
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    } catch (err) {
      console.error(err);
      // Fallback for offline mode
      setSubscriptions(prev => {
        const next = [...prev, sub];
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    }
  };

  const updateSubscription = async (id: string, updatedSub: Subscription) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSub)
      });
      if (!response.ok) throw new Error('Failed to update subscription');
      const updated = await response.json();
      
      setSubscriptions(prev => {
        const next = prev.map(s => s.id === id ? updated : s);
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    } catch (err) {
      console.error(err);
      setSubscriptions(prev => {
        const next = prev.map(s => s.id === id ? updatedSub : s);
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    }
  };

  const removeSubscription = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete subscription');
      
      setSubscriptions(prev => {
        const next = prev.filter(s => s.id !== id);
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    } catch (err) {
      console.error(err);
      setSubscriptions(prev => {
        const next = prev.filter(s => s.id !== id);
        localStorage.setItem('amin_subscriptions', JSON.stringify(next));
        return next;
      });
    }
  };

  const reorderSubscriptions = async (reorderedSubs: Subscription[]) => {
    setSubscriptions(reorderedSubs);
    localStorage.setItem('amin_subscriptions', JSON.stringify(reorderedSubs));
    // Save the order array to backend
    try {
      const orderIds = reorderedSubs.map(s => s.id);
      await fetch(`${API_BASE_URL}/api/subscriptions/order`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderIds)
      });
    } catch(err) {
      console.warn("Could not save order to backend");
    }
  };
  const updateCollection = async (id: string, updatedCollection: Collection) => {
    setCollections(prev => {
      const next = prev.map(c => c.id === id ? updatedCollection : c);
      localStorage.setItem('amin_game_collections', JSON.stringify(next));
      return next;
    });
  };

  const addCollection = async (newCollection: Collection) => {
    setCollections(prev => {
      const next = [...prev, newCollection];
      localStorage.setItem('amin_game_collections', JSON.stringify(next));
      return next;
    });
  };

  const removeCollection = async (id: string) => {
    setCollections(prev => {
      const next = prev.filter(c => c.id !== id);
      localStorage.setItem('amin_game_collections', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    const fetchGames = async () => {
      try {
        // Fetch all data concurrently (with automatic Render fallback if local backend isn't running)
        const [response, orderRes, heroOrderRes] = await Promise.all([
          apiFetch('/api/products'),
          apiFetch('/api/products/order').catch(() => null),
          apiFetch('/api/products/hero-order').catch(() => null)
        ]);
        
        const data = await response.json();
        
        if (Array.isArray(data)) {

          if (orderRes && orderRes.ok) {
            const orderTitles = await orderRes.json();
            if (Array.isArray(orderTitles) && orderTitles.length > 0) {
              data.sort((a: any, b: any) => {
                const idxA = orderTitles.indexOf(a.title);
                const idxB = orderTitles.indexOf(b.title);
                if (idxA === -1 && idxB === -1) {
                  const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
                  const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
                  return dateB - dateA;
                }
                if (idxA === -1) return 1;
                if (idxB === -1) return -1;
                return idxA - idxB;
              });
            }
          }
          
          if (heroOrderRes && heroOrderRes.ok) {
            const heroOrderTitles = await heroOrderRes.json();
            if (Array.isArray(heroOrderTitles)) {
              setHeroOrderState(heroOrderTitles);
              safeSetLocalStorage('amin_hero_order', JSON.stringify(heroOrderTitles));
            }
          }
          
          setCatalog(data);
          safeSetLocalStorage('amin_game_catalog', JSON.stringify(data));
        }
        setCatalogLoaded(true);
      } catch (error) {
        setCatalogLoaded(true);
      }
    };
    fetchGames();
  }, []);

  useEffect(() => { safeSetLocalStorage('gaming_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { safeSetLocalStorage('gaming_admin', isAdmin.toString()); }, [isAdmin]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [playingTrailerUrl, setPlayingTrailerUrl] = useState<string | null>(null);

  // Sync state with URL to enable shareable links
  const [selectedCategory, setSelectedCategoryState] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('page') || 'Store';
    } catch { return 'Store'; }
  });

  const [platformFilter, setPlatformFilterState] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') || 'PS';
    } catch { return 'PS'; }
  });

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedCategoryState(params.get('page') || 'Store');
      setPlatformFilterState(params.get('tab') || 'PS');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setSelectedCategory = (cat: string) => {
    setSelectedCategoryState(cat);
    try {
      const params = new URLSearchParams(window.location.search);
      if (cat === 'Store') {
        params.delete('page');
      } else {
        params.set('page', cat);
      }
      const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
      window.history.pushState({}, '', newUrl);
    } catch {}
  };

  const setPlatformFilter = (pf: string) => {
    setPlatformFilterState(pf);
    try {
      const params = new URLSearchParams(window.location.search);
      if (pf === 'PS') {
        params.delete('tab');
      } else {
        params.set('tab', pf);
      }
      const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
      window.history.pushState({}, '', newUrl);
    } catch {}
  };

  const addToCart = (game: Game, purchaseType: 'permanent' | 'rent' = 'permanent') => {
    setCart(prev => {
      const existing = prev.find(item => item.title === game.title);
      if (existing) return prev;
      return [...prev, { ...game, purchaseType }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (title: string) => { setCart(prev => prev.filter(item => item.title !== title)); };
  const clearCart = () => setCart([]);

  const updateGame = async (oldTitle: string, updatedGame: Game) => {
    const nextCatalog = catalog.map(game => game.title === oldTitle ? updatedGame : game);
    setCatalog(nextCatalog);
    safeSetLocalStorage('amin_game_catalog', JSON.stringify(nextCatalog));
    setCart(prev => prev.map(item => item.title === oldTitle ? updatedGame : item));
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(oldTitle)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedGame)
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error || `Failed to save ${oldTitle} (${res.status})`, 'error');
      }
    } catch (err) {
      showToast(`Network error saving ${oldTitle}`, 'error');
    }
  };

  const addGame = async (game: Game) => {
    const nextCatalog = [game, ...catalog];
    setCatalog(nextCatalog);
    safeSetLocalStorage('amin_game_catalog', JSON.stringify(nextCatalog));
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(game)
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error || `Failed to add ${game.title} (${res.status})`, 'error');
      }
    } catch (err) {
      showToast(`Network error adding ${game.title}`, 'error');
    }
  };

  const removeGame = async (title: string) => {
    const nextCatalog = catalog.filter(game => game.title !== title);
    setCatalog(nextCatalog);
    safeSetLocalStorage('amin_game_catalog', JSON.stringify(nextCatalog));
    setCart(prev => prev.filter(item => item.title !== title));
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(title)}`, { method: 'DELETE' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error || `Failed to remove ${title} (${res.status})`, 'error');
      }
    } catch (err) {
      showToast(`Network error removing ${title}`, 'error');
    }
  };

  const reorderCatalog = async (reorderedGames: Game[]) => {
    setCatalog(reorderedGames);
    safeSetLocalStorage('amin_game_catalog', JSON.stringify(reorderedGames));
    try {
      const orderTitles = reorderedGames.map(g => g.title);
      await fetch(`${API_BASE_URL}/api/products/order`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderTitles)
      });
    } catch(err) {
      console.warn("Could not save catalog order to backend");
    }
  };

  const resetCatalog = () => {
    setCatalog([]);
    safeSetLocalStorage('amin_game_catalog', JSON.stringify([]));
    setCart([]);
  };

  // ==================== SHOP & PS PLUS STATE (DATABASE-BACKED) ====================
  const [sheetGames] = useState<SheetGameAvailability[]>([]);
  const [sheetGamesByKey] = useState<Record<string, SheetGameAvailability>>({});
  const [psPlusData, setPsPlusData] = useState<PsPlusSheetData>(() => {
    try {
      const saved = localStorage.getItem('amin_ps_plus_pricing');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.extra && parsed?.deluxe) return parsed;
      }
    } catch {}
    return DEFAULT_PS_PLUS_DATA;
  });

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/settings/ps-plus`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.extra && data?.deluxe) {
          setPsPlusData(data);
          safeSetLocalStorage('amin_ps_plus_pricing', JSON.stringify(data));
        }
      })
      .catch(() => {});
  }, []);

  const updatePsPlusData = async (next: PsPlusSheetData): Promise<boolean> => {
    setPsPlusData(next);
    safeSetLocalStorage('amin_ps_plus_pricing', JSON.stringify(next));
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/ps-plus`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error || `Failed to save PS Plus pricing (${res.status})`, 'error');
        return false;
      }
      const result = await res.json().catch(() => ({}));
      if (result?.data?.extra && result?.data?.deluxe) {
        setPsPlusData(result.data);
        safeSetLocalStorage('amin_ps_plus_pricing', JSON.stringify(result.data));
      }
      showToast('PS Plus Extra & Deluxe prices saved!', 'success');
      return true;
    } catch {
      showToast('Network error saving PS Plus pricing', 'error');
      return false;
    }
  };
  const [sheetLoaded] = useState(true);
  const [sheetRefreshing] = useState(false);
  const [sheetLastUpdated] = useState<string | null>(null);
  const [shopOffersOnly, setShopOffersOnly] = useState(false);

  const refreshSheetAvailability = useCallback(async () => {}, []);

  // Use strictly the available games from our database (catalog)
  const mergedShopGames = useMemo<Game[]>(() => {
    return catalog.filter(
      g => !g.categories?.some(c => c.toLowerCase() === 'bundles') && isGameAvailable(g)
    );
  }, [catalog]);

  return React.createElement(StoreContext.Provider, {
    value: {
      collections, updateCollection, addCollection, removeCollection,
      bundleDiscounts, updateBundleDiscounts,
      subscriptions, addSubscription, updateSubscription, removeSubscription, reorderSubscriptions,
      cart, addToCart, removeFromCart, clearCart,
      isCartOpen, setIsCartOpen,
      selectedCategory, setSelectedCategory,
      playingTrailerUrl, setPlayingTrailerUrl,
      platformFilter, setPlatformFilter,
      catalogLoaded, subscriptionsLoaded,
      isAdmin, setIsAdmin,
      showAdminLogin, setShowAdminLogin,
      catalog, heroOrder, setHeroOrder, updateGame, addGame, removeGame, reorderCatalog, resetCatalog,
      toasts, showToast, removeToast, confirmReq, setConfirmReq,
      globalTagColors, updateGlobalTagColors,
      customGenres, saveCustomGenres,
      sheetGames, sheetGamesByKey, psPlusData, updatePsPlusData, sheetLoaded, sheetRefreshing, sheetLastUpdated, refreshSheetAvailability,
      mergedShopGames, shopOffersOnly, setShopOffersOnly
    }
  }, children);
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
