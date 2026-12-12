import { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  ExternalLink,
  SlidersHorizontal,
  ArrowUpDown,
  Tag,
  ChevronDown,
  Gamepad2,
  FileSpreadsheet,
} from 'lucide-react';
import { useStore, Game, matchesPlatform } from '../context/StoreContext';
import { LIVE_SHEET_URL } from '../utils/image';
import { getDbGamePriceNum, getDbGamePriceStr, getOfferPricing, selectExclusiveOfferGames } from '../utils/offers';
import GameCoverImage from './GameCoverImage';
import PlatformTags from './PlatformTags';

type PriceFilter = 'all' | 'upto300' | '300to500' | 'above500';
type PlatformChoice = 'all' | 'ps5' | 'ps4_ps5';
type SortOption = 'newest' | 'az' | 'za' | 'low_high' | 'high_low';

export default function ShopGames() {
  const {
    catalog,
    catalogLoaded,
    setSelectedCategory,
    shopOffersOnly,
    setShopOffersOnly,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [platformChoice, setPlatformChoice] = useState<PlatformChoice>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [visibleCount, setVisibleCount] = useState(30);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const activeFilterCount =
    (priceFilter !== 'all' ? 1 : 0) +
    (platformChoice !== 'all' ? 1 : 0) +
    (shopOffersOnly ? 1 : 0);

  useEffect(() => {
    setVisibleCount(30);
  }, [searchTerm, priceFilter, platformChoice, sortBy, shopOffersOnly]);

  const getDisplayPriceStr = (game: Game): string => getDbGamePriceStr(game);
  const getEffectivePrice = (game: Game): number => getDbGamePriceNum(game);

  const dbGames = useMemo(() => {
    return catalog.filter(
      (g) =>
        !g.categories?.some((c) => c.toLowerCase() === 'bundles') &&
        matchesPlatform(g.categories, 'PS')
    );
  }, [catalog]);

  const exclusiveOfferTitles = useMemo(() => {
    return new Set(selectExclusiveOfferGames(dbGames, 15).map((g) => g.title));
  }, [dbGames]);

  const filteredAndSorted = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = dbGames.filter((game) => {
      if (query && !game.title.toLowerCase().includes(query)) return false;

      if (shopOffersOnly && !exclusiveOfferTitles.has(game.title)) return false;

      // Platform Filter: PS5 vs PS4 & PS5
      const cats = (game.categories || []).map((c) => c.toUpperCase());
      const hasPS5 = cats.includes('PS5');
      const hasPS4 = cats.includes('PS4');

      if (platformChoice === 'ps5') {
        if (!hasPS5) return false;
      } else if (platformChoice === 'ps4_ps5') {
        if (!hasPS4) return false;
      }

      // Price Filter: upto 300, >300 upto 500, >500
      const price = getEffectivePrice(game);
      if (priceFilter === 'upto300') {
        if (price <= 0 || price > 300) return false;
      } else if (priceFilter === '300to500') {
        if (price <= 300 || price > 500) return false;
      } else if (priceFilter === 'above500') {
        if (price <= 500) return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'az') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'za') {
        return b.title.localeCompare(a.title);
      }
      if (sortBy === 'low_high') {
        return getEffectivePrice(a) - getEffectivePrice(b);
      }
      if (sortBy === 'high_low') {
        return getEffectivePrice(b) - getEffectivePrice(a);
      }
      // Newest first (preserve DB releaseDate / catalog order)
      const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
      const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
      if (dateA !== dateB) return dateB - dateA;
      return 0;
    });

    return sorted;
  }, [dbGames, searchTerm, priceFilter, platformChoice, sortBy, shopOffersOnly, exclusiveOfferTitles]);

  const displayedGames = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  return (
    <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 py-4 sm:py-8 md:py-12 space-y-4 sm:space-y-8">
      {/* Compact Header & Live Sheet Link */}
      <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 shadow-sm flex items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h1 className="text-lg sm:text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-wide sm:tracking-wider flex items-center gap-2 sm:gap-3">
            <Gamepad2 className="w-5 h-5 sm:w-7 sm:h-7 text-gray-900 shrink-0" />
            <span className="truncate">Shop Games</span>
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-[#4B5563] max-w-2xl">
            Browse PlayStation games from our catalogue. Check our real-time Google Sheet anytime to verify instant slot availability.
          </p>
        </div>

        <a
          href={LIVE_SHEET_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-5 sm:py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-sm sm:shadow-md shrink-0"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
          <span className="sm:hidden">Live Stock</span>
          <span className="hidden sm:inline">Real-Time Availability Sheet</span>
          <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </a>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3 sm:p-6 shadow-sm space-y-3 sm:space-y-5">
        <div className="flex flex-col md:flex-row gap-2.5 sm:gap-4 items-stretch md:items-center justify-between">
          {/* Search + Mobile Filter Icon + Sort */}
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1 md:max-w-md">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search games..."
                className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl py-2 sm:py-2.5 pl-8 sm:pl-10 pr-3 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400"
              />
            </div>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setShowMobileFilters((prev) => !prev)}
              aria-expanded={showMobileFilters}
              className={`md:hidden relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider shrink-0 cursor-pointer transition-colors ${
                showMobileFilters || activeFilterCount > 0
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-[#F5F4EE] text-gray-900 border-[#E5E7EB]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-emerald-500 text-white text-[9px] font-black">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort Dropdown & Desktop Offers Toggle */}
          <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3">
            <button
              onClick={() => setShopOffersOnly(!shopOffersOnly)}
              className={`hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                shopOffersOnly
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Offers Only</span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 flex-1 md:flex-none justify-between">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#4B5563]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort games"
                  className="bg-transparent text-[11px] sm:text-xs font-bold text-gray-900 uppercase tracking-wider focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="az">A - Z</option>
                  <option value="za">Z - A</option>
                  <option value="low_high">Lowest to Highest</option>
                  <option value="high_low">Highest to Lowest</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShopOffersOnly(!shopOffersOnly)}
              className={`md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
                shopOffersOnly
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB]'
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>Offers</span>
            </button>
          </div>
        </div>

        {/* Platform & Price Filter Pills (Collapsed behind Filter icon on mobile) */}
        <div className={`${showMobileFilters ? 'flex' : 'hidden'} md:flex flex-col lg:flex-row gap-3 sm:gap-4 pt-3 border-t border-[#E5E7EB]/80 justify-between`}>
          {/* Platform Filter */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar pb-0.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#4B5563] mr-1 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Platform:
            </span>
            {[
              { id: 'all', label: 'All Platforms' },
              { id: 'ps5', label: 'PS5' },
              { id: 'ps4_ps5', label: 'PS4 & PS5' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setPlatformChoice(opt.id as PlatformChoice)}
                className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
                  platformChoice === opt.id
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                    : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300 hover:text-gray-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Price Filter */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar pb-0.5">
            <span className="hidden sm:inline text-[11px] font-black uppercase tracking-widest text-[#4B5563] mr-1 shrink-0">
              Price:
            </span>
            {[
              { id: 'all', label: 'All Prices' },
              { id: 'upto300', label: '≤ ₹300' },
              { id: '300to500', label: '₹300 – ₹500' },
              { id: 'above500', label: '> ₹500' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setPriceFilter(opt.id as PriceFilter)}
                className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
                  priceFilter === opt.id
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                    : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300 hover:text-gray-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4B5563]">
        <span>
          Showing {displayedGames.length} of {filteredAndSorted.length} Games
          {!catalogLoaded ? ' (Loading...)' : ''}
        </span>
        {(priceFilter !== 'all' || platformChoice !== 'all' || shopOffersOnly || searchTerm) && (
          <button
            onClick={() => {
              setPriceFilter('all');
              setPlatformChoice('all');
              setShopOffersOnly(false);
              setSearchTerm('');
            }}
            className="text-gray-900 underline hover:text-emerald-600 cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Games Grid */}
      {displayedGames.length === 0 ? (
        <div className="bg-[#FCFBF6] border border-dashed border-[#D1D5DB] rounded-2xl p-8 sm:p-12 text-center space-y-3">
          <Gamepad2 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto" />
          <h3 className="text-base sm:text-lg font-black text-gray-900 uppercase tracking-wider">No Matching Games</h3>
          <p className="text-xs sm:text-sm text-[#4B5563]">
            Try adjusting your price range, platform filter, or search term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-6">
          {displayedGames.map((game, idx) => {
            const displayPrice = getDisplayPriceStr(game);
            const isOfferGame = exclusiveOfferTitles.has(game.title);
            const showDiscountPricing = shopOffersOnly || isOfferGame;
            const offerPricing = showDiscountPricing ? getOfferPricing(game) : null;

            return (
              <motion.div
                key={game.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: (idx % 15) * 0.015 }}
                onClick={() => setSelectedCategory('Game: ' + game.title)}
                className="group bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F4EE]">
                  <GameCoverImage
                    title={game.title}
                    customCoverUrl={game.customCoverUrl}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 saturate-[1.1]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                  <PlatformTags platforms={game.categories} tagColors={game.tagColors} />

                  {(game.onSale || (shopOffersOnly && offerPricing)) && (
                    <div className="absolute top-2 left-2 z-10">
                      <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 sm:px-2 py-0.5 rounded uppercase tracking-wider shadow">
                        {offerPricing ? `SAVE ${offerPricing.discountPct}%` : 'OFFER'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between bg-[#FCFBF6]">
                  <div>
                    <h3 className="text-[11px] sm:text-sm font-bold text-[#1F2937] group-hover:text-gray-900 truncate uppercase">
                      {game.title}
                    </h3>
                    <p className="hidden sm:block text-[10px] text-[#9CA3AF] font-bold tracking-wider uppercase mt-1 truncate">
                      {game.genre || 'Digital Edition'}
                    </p>
                  </div>

                  <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-[#E5E7EB]/70 flex items-center justify-between gap-1">
                    <div className="flex flex-col">
                      {shopOffersOnly && offerPricing ? (
                        <span className="text-[9px] sm:text-[10px] font-bold text-red-400 line-through">
                          ₹{offerPricing.crossedOutPrice}
                        </span>
                      ) : (
                        game.onSale &&
                        game.originalPrice && (
                          <span className="text-[9px] sm:text-[10px] font-bold text-red-400 line-through">
                            {game.originalPrice}
                          </span>
                        )
                      )}
                      <span className="text-xs sm:text-base font-black text-gray-900">
                        {displayPrice}
                      </span>
                    </div>

                    <span className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg bg-gray-900 group-hover:bg-emerald-600 text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-colors">
                      View
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="pt-4 flex justify-center">
          <button
            onClick={() => setVisibleCount((prev) => prev + 30)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg cursor-pointer"
          >
            <span>Show More Games</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
