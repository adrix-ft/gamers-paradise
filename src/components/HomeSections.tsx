import { useMemo, useRef, useState, useEffect, lazy, Suspense, type RefObject } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useStore, matchesPlatform, isGameAvailable } from '../context/StoreContext';
import { useReviewsAndProofs } from '../utils/reviews';
import {
  getFirstLetterBucket,
  groupGamesByFirstLetter,
  sortGamesList,
} from '../utils/catalogue';
import { gameMatchesGenre, getAvailableGenresFromGames } from '../utils/genres';
import AlphabetJumpBar from './AlphabetJumpBar';
import GameCatalogueCard from './GameCatalogueCard';

const Subscriptions = lazy(() => import('./Subscriptions'));
const HowItWorks = lazy(() => import('./HowItWorks'));

type HomePlatform = 'all' | 'ps5' | 'ps4_ps5';

export default function HomeSections() {
  const {
    catalog,
    setSelectedCategory,
    setShopOffersOnly,
  } = useStore();

  // Strictly use our available database (catalog) PlayStation games
  const dbGames = useMemo(() => {
    return catalog.filter(
      (g) =>
        isGameAvailable(g) &&
        !g.categories?.some((c) => c.toLowerCase() === 'bundles') &&
        matchesPlatform(g.categories, 'PS')
    );
  }, [catalog]);

  // Homepage A–Z Catalogue Directory State
  const [azSearch, setAzSearch] = useState('');
  const [azPlatform, setAzPlatform] = useState<HomePlatform>('all');
  const [azGenre, setAzGenre] = useState<string>('all');
  const [azOrder, setAzOrder] = useState<'az' | 'za'>('az');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [showAllLetterGroups, setShowAllLetterGroups] = useState(false);

  const availableGenres = useMemo(() => getAvailableGenresFromGames(dbGames), [dbGames]);

  const azBaseFiltered = useMemo(() => {
    const q = azSearch.trim().toLowerCase();
    return dbGames.filter((game) => {
      if (q && !game.title.toLowerCase().includes(q)) return false;
      if (!gameMatchesGenre(game, azGenre)) return false;
      const cats = (game.categories || []).map((c) => c.toUpperCase());
      if (azPlatform === 'ps5' && !cats.includes('PS5')) return false;
      if (azPlatform === 'ps4_ps5' && !cats.includes('PS4')) return false;
      return true;
    });
  }, [dbGames, azSearch, azPlatform, azGenre]);

  const availableLetters = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const game of azBaseFiltered) {
      const bucket = getFirstLetterBucket(game.title);
      counts[bucket] = (counts[bucket] || 0) + 1;
    }
    return counts;
  }, [azBaseFiltered]);

  useEffect(() => {
    if (selectedLetter !== 'ALL' && !availableLetters[selectedLetter]) {
      setSelectedLetter('ALL');
    }
  }, [availableLetters, selectedLetter]);

  const azGrouped = useMemo(() => {
    const filtered =
      selectedLetter === 'ALL'
        ? azBaseFiltered
        : azBaseFiltered.filter((g) => getFirstLetterBucket(g.title) === selectedLetter);
    return groupGamesByFirstLetter(sortGamesList(filtered, azOrder));
  }, [azBaseFiltered, selectedLetter, azOrder]);

  const INITIAL_GROUPS_CAP = 6;
  const visibleAzGroups =
    selectedLetter === 'ALL' && !showAllLetterGroups && azGrouped.length > INITIAL_GROUPS_CAP
      ? azGrouped.slice(0, INITIAL_GROUPS_CAP)
      : azGrouped;
  const hiddenGroupCount = Math.max(0, azGrouped.length - visibleAzGroups.length);

  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const { displayedReviews, avgRating } = useReviewsAndProofs(catalog);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const scrollHorizontal = (
    ref: RefObject<HTMLDivElement | null>,
    direction: 'left' | 'right'
  ) => {
    const el = ref.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.85, 420);
    el.scrollBy({ left: direction === 'right' ? distance : -distance, behavior: 'smooth' });
  };

  const handleViewAllGames = () => {
    setShopOffersOnly(false);
    setSelectedCategory('Shop Games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReviews = () => {
    setSelectedCategory('Proofs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGame = (title: string) => {
    setSelectedCategory('Game: ' + title);
  };

  const isCompactAzMobile = selectedLetter === 'ALL';

  return (
    <div className="space-y-7 sm:space-y-14 md:space-y-16">
      {/* 1. BROWSE CATALOGUE A-Z SECTION */}
      <section className="space-y-3 sm:space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-4.5 sm:h-7 bg-[#0B2D5B] rounded-full shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Gamepad2 className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#0B2D5B] shrink-0" />
                <h2 className="text-[13px] sm:text-xl font-bold tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                  Browse Games A–Z
                </h2>
                <span className="hidden xs:inline-flex px-2 py-0.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[10px] font-semibold text-[#4B5563] shrink-0">
                  {azBaseFiltered.length} Titles
                </span>
              </div>
              <p className="hidden sm:block text-xs text-[#6B7280] font-medium mt-0.5">
                Jump straight to any game by its first letter
              </p>
            </div>
          </div>

          <button
            onClick={handleViewAllGames}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#FCFBF6] hover:bg-[#0B2D5B] text-gray-900 hover:text-white border border-[#D1D5DB] hover:border-[#0B2D5B] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer group shrink-0"
          >
            <span className="sm:hidden">Filters</span>
            <span className="hidden sm:inline">Full Shop &amp; Filters</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Sleek Unified A-Z Control Card */}
        <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-2.5 sm:p-5 shadow-xs space-y-2.5 sm:space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            {/* Search */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={azSearch}
                onChange={(e) => setAzSearch(e.target.value)}
                placeholder="Filter by title..."
                className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl py-1.5 sm:py-2 pl-8 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400"
              />
            </div>

            {/* Platform Pills + Genre + A-Z / Z-A Toggle */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              <div className="flex items-center gap-1 bg-[#F5F4EE] p-1 rounded-xl border border-[#E5E7EB]">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'ps5', label: 'PS5' },
                  { id: 'ps4_ps5', label: 'PS4 & PS5' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAzPlatform(opt.id as HomePlatform)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
                      azPlatform === opt.id
                        ? 'bg-white text-gray-900 shadow-2xs border border-[#E5E7EB]'
                        : 'text-[#6B7280] hover:text-gray-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {availableGenres.length > 0 && (
                <select
                  value={azGenre}
                  onChange={(e) => setAzGenre(e.target.value)}
                  aria-label="Filter by genre"
                  className="px-2.5 py-1.5 sm:py-2 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-[10px] sm:text-xs font-medium uppercase tracking-wider text-gray-900 focus:outline-none focus:border-[#0B2D5B] cursor-pointer"
                >
                  <option value="all">All Genres</option>
                  {availableGenres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => setAzOrder((prev) => (prev === 'az' ? 'za' : 'az'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB] border border-[#E5E7EB] text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-900 cursor-pointer shrink-0 transition-colors"
              >
                <ArrowUpDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0B2D5B]" />
                <span>{azOrder === 'az' ? 'A – Z' : 'Z – A'}</span>
              </button>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#E5E7EB]/70">
            <AlphabetJumpBar
              selectedLetter={selectedLetter}
              availableLetters={availableLetters}
              onSelectLetter={(letter) => {
                setSelectedLetter(letter);
                if (letter !== 'ALL') setShowAllLetterGroups(true);
              }}
            />
          </div>
        </div>

        {/* Grouped A-Z Sections */}
        {visibleAzGroups.length === 0 ? (
          <div className="bg-[#FCFBF6] border border-dashed border-[#D1D5DB] rounded-2xl p-8 text-center space-y-2">
            <Gamepad2 className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-gray-900 uppercase">
              No Games Found
            </p>
            <button
              type="button"
              onClick={() => {
                setAzSearch('');
                setAzPlatform('all');
                setAzGenre('all');
                setSelectedLetter('ALL');
              }}
              className="text-xs font-bold text-[#0B2D5B] underline cursor-pointer"
            >
              Reset Catalogue Filters
            </button>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {visibleAzGroups.map(([letter, games]) => (
              <div key={letter} className="space-y-2.5 sm:space-y-3.5">
                {/* Circular Letter Badge Header */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0B2D5B] text-white font-semibold text-xs sm:text-sm flex items-center justify-center shadow-sm shrink-0">
                    {letter}
                  </span>
                  <div className="h-px flex-1 bg-[#E5E7EB]" />
                  <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[#6B7280] bg-[#FCFBF6] border border-[#E5E7EB] px-2.5 py-0.5 sm:py-1 rounded-full shrink-0">
                    {games.length} {games.length === 1 ? 'Game' : 'Games'}
                  </span>
                </div>

                <div
                  className={
                    isCompactAzMobile
                      ? 'flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 hide-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 md:gap-5 sm:overflow-visible'
                      : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-5'
                  }
                >
                  {games.map((game, idx) => (
                    <GameCatalogueCard
                      key={game.title}
                      game={game}
                      idx={idx}
                      horizontalOnMobile={isCompactAzMobile}
                      onSelect={handleSelectGame}
                    />
                  ))}
                </div>
              </div>
            ))}

            {hiddenGroupCount > 0 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllLetterGroups(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-900 hover:bg-[#0B2D5B] text-white text-xs font-bold uppercase tracking-wider shadow-md transition-colors cursor-pointer"
                >
                  <span>Show All A–Z Letters ({hiddenGroupCount} more sections)</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. PS PLUS & OTHER SUBSCRIPTIONS SECTION */}
      <Suspense fallback={null}>
        <section>
          <Subscriptions embedded />
        </section>

        {/* 3. HOW IT WORKS SECTION */}
        <section>
          <HowItWorks embedded />
        </section>
      </Suspense>

      {/* 4. CUSTOMER REVIEWS SECTION */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-6">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-5 sm:h-7 bg-emerald-500 rounded-full shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" fill="currentColor" />
                <h2 className="text-sm sm:text-xl font-bold tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                  Customer Reviews
                </h2>
                {displayedReviews.length > 0 && (
                  <span className="hidden xs:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-semibold shrink-0">
                    {avgRating} ★
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-xs text-[#6B7280] font-medium mt-0.5">
                Verified feedback from PlayStation gamers across India
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollHorizontal(reviewsScrollRef, 'left')}
              aria-label="Scroll reviews left"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#FCFBF6] hover:bg-[#E5E7EB] border border-[#D1D5DB] items-center justify-center text-gray-900 transition-colors cursor-pointer shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollHorizontal(reviewsScrollRef, 'right')}
              aria-label="Scroll reviews right"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#FCFBF6] hover:bg-[#E5E7EB] border border-[#D1D5DB] items-center justify-center text-gray-900 transition-colors cursor-pointer shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleOpenReviews}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#FCFBF6] hover:bg-gray-900 text-gray-900 hover:text-white border border-[#D1D5DB] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md cursor-pointer group"
            >
              <span>All Reviews</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {displayedReviews.length === 0 ? (
          <div className="bg-[#FCFBF6] border border-dashed border-[#D1D5DB] rounded-2xl p-6 sm:p-8 text-center space-y-2">
            <p className="text-xs sm:text-sm font-bold text-gray-900">
              No customer reviews yet.
            </p>
            <button
              type="button"
              onClick={handleOpenReviews}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 hover:bg-[#0B2D5B] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <span>Write the First Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
        <div
          ref={reviewsScrollRef}
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-5 pb-2 sm:pb-4 hide-scrollbar sm:custom-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0"
        >
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="w-[74vw] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs sm:shadow-sm flex flex-col justify-between gap-2.5 sm:gap-3 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 uppercase tracking-wide truncate">
                      {rev.name}
                    </h3>
                    <p className="text-[10px] text-[#6B7280] font-medium">
                      {new Date(rev.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                          i <= rev.rating ? 'text-amber-400' : 'text-gray-200'
                        }`}
                        fill={i <= rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-[#374151] leading-relaxed line-clamp-3">
                  {rev.comment}
                </p>
              </div>

              {rev.photoUrl && (
                <div className="pt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(rev.photoUrl!)}
                    className="group relative w-14 sm:w-16 aspect-[3/4] rounded-lg overflow-hidden border border-[#E5E7EB] bg-[#F5F4EE] cursor-pointer shrink-0"
                  >
                    <img
                      src={rev.photoUrl}
                      alt={`Review by ${rev.name}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenReviews}
                    className="text-[10px] font-medium uppercase tracking-wider text-emerald-700 hover:underline cursor-pointer"
                  >
                    Write a Review →
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        )}
      </section>

      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-[#FCFBF6] rounded-2xl border border-[#D1D5DB] p-2.5 shadow-2xl cursor-default"
          >
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              aria-label="Close image preview"
              className="absolute -top-3 -right-3 bg-white text-gray-900 p-2 rounded-full shadow-lg border border-[#E5E7EB] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewPhoto}
              alt="Customer review photo"
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
