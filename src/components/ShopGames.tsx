import { useState, useMemo, useEffect } from 'react';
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
import { useStore, matchesPlatform, isGameAvailable } from '../context/StoreContext';
import { LIVE_SHEET_URL } from '../utils/image';
import { getDbGamePriceNum, selectExclusiveOfferGames } from '../utils/offers';
import {
  getFirstLetterBucket,
  groupGamesByFirstLetter,
  sortGamesList,
} from '../utils/catalogue';
import { gameMatchesGenre, getAvailableGenresFromGames } from '../utils/genres';
import AlphabetJumpBar from './AlphabetJumpBar';
import GameCatalogueCard from './GameCatalogueCard';

type PriceFilter = 'all' | 'upto300' | '300to500' | 'above500';
type PlatformChoice = 'all' | 'ps5' | 'ps4_ps5';
type SortOption = 'az' | 'za' | 'newest' | 'low_high' | 'high_low';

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
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('az');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState(40);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const activeFilterCount =
    (priceFilter !== 'all' ? 1 : 0) +
    (platformChoice !== 'all' ? 1 : 0) +
    (genreFilter !== 'all' ? 1 : 0) +
    (shopOffersOnly ? 1 : 0) +
    (selectedLetter !== 'ALL' ? 1 : 0);

  useEffect(() => {
    setVisibleCount(selectedLetter === 'ALL' ? 40 : 200);
  }, [searchTerm, priceFilter, platformChoice, genreFilter, sortBy, shopOffersOnly, selectedLetter]);

  const dbGames = useMemo(() => {
    return catalog.filter(
      (g) =>
        isGameAvailable(g) &&
        !g.categories?.some((c) => c.toLowerCase() === 'bundles') &&
        matchesPlatform(g.categories, 'PS')
    );
  }, [catalog]);

  const availableGenres = useMemo(() => getAvailableGenresFromGames(dbGames), [dbGames]);

  const exclusiveOfferTitles = useMemo(() => {
    return new Set(selectExclusiveOfferGames(dbGames, 15).map((g) => g.title));
  }, [dbGames]);

  const baseFiltered = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return dbGames.filter((game) => {
      if (query && !game.title.toLowerCase().includes(query)) return false;
      if (shopOffersOnly && !exclusiveOfferTitles.has(game.title)) return false;
      if (!gameMatchesGenre(game, genreFilter)) return false;

      const cats = (game.categories || []).map((c) => c.toUpperCase());
      const hasPS5 = cats.includes('PS5');
      const hasPS4 = cats.includes('PS4');

      if (platformChoice === 'ps5' && !hasPS5) return false;
      if (platformChoice === 'ps4_ps5' && !hasPS4) return false;

      const price = getDbGamePriceNum(game);
      if (priceFilter === 'upto300' && (price <= 0 || price > 300)) return false;
      if (priceFilter === '300to500' && (price <= 300 || price > 500)) return false;
      if (priceFilter === 'above500' && price <= 500) return false;

      return true;
    });
  }, [dbGames, searchTerm, priceFilter, platformChoice, genreFilter, shopOffersOnly, exclusiveOfferTitles]);

  const availableLetters = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const game of baseFiltered) {
      const bucket = getFirstLetterBucket(game.title);
      counts[bucket] = (counts[bucket] || 0) + 1;
    }
    return counts;
  }, [baseFiltered]);

  useEffect(() => {
    if (selectedLetter !== 'ALL' && !availableLetters[selectedLetter]) {
      setSelectedLetter('ALL');
    }
  }, [availableLetters, selectedLetter]);

  const filteredAndSorted = useMemo(() => {
    const letterFiltered =
      selectedLetter === 'ALL'
        ? baseFiltered
        : baseFiltered.filter((g) => getFirstLetterBucket(g.title) === selectedLetter);

    return sortGamesList(letterFiltered, sortBy);
  }, [baseFiltered, selectedLetter, sortBy]);

  const isAlphabeticalMode = sortBy === 'az' || sortBy === 'za';
  const displayedGames =
    isAlphabeticalMode && selectedLetter === 'ALL'
      ? filteredAndSorted
      : filteredAndSorted.slice(0, visibleCount);
  const hasMore =
    !(isAlphabeticalMode && selectedLetter === 'ALL') &&
    visibleCount < filteredAndSorted.length;

  const groupedByLetter = useMemo(() => {
    if (!isAlphabeticalMode) return [];
    return groupGamesByFirstLetter(displayedGames);
  }, [displayedGames, isAlphabeticalMode]);

  const isCompactGroupedMobile = isAlphabeticalMode && selectedLetter === 'ALL';

  const handleSelectGame = (title: string) => {
    setSelectedCategory('Game: ' + title);
  };

  return (
    <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 py-4 sm:py-8 md:py-10 space-y-4 sm:space-y-6">
      {/* Compact Header & Live Sheet Link */}
      <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-3.5 sm:p-7 shadow-sm flex items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h1 className="text-lg sm:text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-wide sm:tracking-wider flex items-center gap-2 sm:gap-3">
            <Gamepad2 className="w-5 h-5 sm:w-7 sm:h-7 text-[#0B2D5B] shrink-0" />
            <span className="truncate">Shop Games</span>
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-[#4B5563] max-w-2xl">
            Browse PlayStation games A–Z or filter by platform and price. Check our real-time Google Sheet anytime for live slot availability.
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

      {/* Filters, Sorting & A-Z Index Bar */}
      <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
        <div className="flex flex-col md:flex-row gap-2.5 sm:gap-4 items-stretch md:items-center justify-between">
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
                  <option value="az">A - Z</option>
                  <option value="za">Z - A</option>
                  <option value="newest">Newest First</option>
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

        {/* Platform & Price Filter Pills */}
        <div
          className={`${
            showMobileFilters ? 'flex' : 'hidden'
          } md:flex flex-col lg:flex-row gap-3 sm:gap-4 pt-3 border-t border-[#E5E7EB]/80 justify-between`}
        >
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

        {/* Genre Filter Row */}
        {availableGenres.length > 0 && (
          <div
            className={`${
              showMobileFilters ? 'flex' : 'hidden'
            } md:flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar pb-0.5 pt-2.5 border-t border-[#E5E7EB]/60`}
          >
            <span className="hidden sm:inline text-[11px] font-black uppercase tracking-widest text-[#4B5563] mr-1 shrink-0">
              Genre:
            </span>
            <button
              type="button"
              onClick={() => setGenreFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
                genreFilter === 'all'
                  ? 'bg-[#0B2D5B] text-white border-[#0B2D5B] shadow-sm'
                  : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300 hover:text-gray-900'
              }`}
            >
              All Genres
            </button>
            {availableGenres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setGenreFilter(genre)}
                className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
                  genreFilter === genre
                    ? 'bg-[#0B2D5B] text-white border-[#0B2D5B] shadow-sm'
                    : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300 hover:text-gray-900'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        )}

        {/* A–Z First-Letter Quick Jump Index */}
        <div className="pt-3 border-t border-[#E5E7EB]/80">
          <AlphabetJumpBar
            selectedLetter={selectedLetter}
            availableLetters={availableLetters}
            onSelectLetter={setSelectedLetter}
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4B5563]">
        <span>
          Showing {displayedGames.length} of {filteredAndSorted.length} Games
          {selectedLetter !== 'ALL' ? ` • Letter "${selectedLetter}"` : ''}
          {!catalogLoaded ? ' (Loading...)' : ''}
        </span>
        {(priceFilter !== 'all' ||
          platformChoice !== 'all' ||
          genreFilter !== 'all' ||
          shopOffersOnly ||
          searchTerm ||
          selectedLetter !== 'ALL') && (
          <button
            onClick={() => {
              setPriceFilter('all');
              setPlatformChoice('all');
              setGenreFilter('all');
              setShopOffersOnly(false);
              setSearchTerm('');
              setSelectedLetter('ALL');
            }}
            className="text-gray-900 underline hover:text-emerald-600 cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Games Display: Alphabetical First-Letter Groups OR Flat Grid */}
      {displayedGames.length === 0 ? (
        <div className="bg-[#FCFBF6] border border-dashed border-[#D1D5DB] rounded-2xl p-8 sm:p-12 text-center space-y-3">
          <Gamepad2 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto" />
          <h3 className="text-base sm:text-lg font-black text-gray-900 uppercase tracking-wider">
            No Matching Games
          </h3>
          <p className="text-xs sm:text-sm text-[#4B5563]">
            Try adjusting your letter, price range, platform filter, or search term.
          </p>
        </div>
      ) : isAlphabeticalMode ? (
        <div className="space-y-6 sm:space-y-10">
          {groupedByLetter.map(([letter, games]) => (
            <section key={letter} id={`letter-${letter}`} className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#0B2D5B] text-white font-black text-sm sm:text-base flex items-center justify-center shadow-sm shrink-0">
                  {letter}
                </span>
                <div className="h-px flex-1 bg-[#E5E7EB]" />
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#6B7280] bg-[#FCFBF6] border border-[#E5E7EB] px-2.5 py-1 rounded-full shrink-0">
                  {games.length} {games.length === 1 ? 'Game' : 'Games'}
                </span>
              </div>

              <div
                className={
                  isCompactGroupedMobile
                    ? 'flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 hide-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 md:gap-5 sm:overflow-visible'
                    : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-5'
                }
              >
                {games.map((game, idx) => (
                  <GameCatalogueCard
                    key={game.title}
                    game={game}
                    idx={idx}
                    isOfferGame={exclusiveOfferTitles.has(game.title)}
                    showOfferBadge={Boolean(shopOffersOnly)}
                    showCrossedOfferPrice={Boolean(shopOffersOnly)}
                    horizontalOnMobile={isCompactGroupedMobile}
                    onSelect={handleSelectGame}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-6">
          {displayedGames.map((game, idx) => (
            <GameCatalogueCard
              key={game.title}
              game={game}
              idx={idx}
              isOfferGame={exclusiveOfferTitles.has(game.title)}
              showOfferBadge={Boolean(shopOffersOnly)}
              showCrossedOfferPrice={Boolean(shopOffersOnly)}
              onSelect={handleSelectGame}
            />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="pt-4 flex justify-center">
          <button
            onClick={() => setVisibleCount((prev) => prev + 40)}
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
