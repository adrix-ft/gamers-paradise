import { useMemo, useRef, useState, type RefObject } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Sparkles, Tag, Star, X } from 'lucide-react';
import { useStore, Game, matchesPlatform } from '../context/StoreContext';
import { getDbGamePriceStr, getOfferPricing, selectExclusiveOfferGames } from '../utils/offers';
import { useReviewsAndProofs } from '../utils/reviews';
import GameCoverImage from './GameCoverImage';
import PlatformTags from './PlatformTags';

export default function HomeSections() {
  const {
    catalog,
    setSelectedCategory,
    setShopOffersOnly,
  } = useStore();

  // Strictly use our database (catalog) PlayStation games
  const dbGames = useMemo(() => {
    return catalog.filter(
      g =>
        !g.categories?.some(c => c.toLowerCase() === 'bundles') &&
        matchesPlatform(g.categories, 'PS')
    );
  }, [catalog]);

  // Trending & New Games: preserve database order & featured/newest games
  const trendingGames = useMemo(() => {
    const sorted = [...dbGames].sort((a, b) => {
      const score = (g: Game) => {
        let s = 0;
        if (g.showInHero) s += 5;
        if (g.isFeaturedPromo) s += 4;
        if (g.categories?.some(c => c === 'Top Sellers' || c === 'Popular games')) s += 3;
        if (g.customCoverUrl) s += 2;
        return s;
      };
      const diff = score(b) - score(a);
      if (diff !== 0) return diff;
      const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
      const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
      return dateB - dateA;
    });

    return sorted.slice(0, 10);
  }, [dbGames]);

  // Exclusive Offers: automatically picks deterministic offers from DB (keeping DB price, adding higher crossed-out price)
  const offerGames = useMemo(() => {
    return selectExclusiveOfferGames(dbGames, 10);
  }, [dbGames]);

  const handleViewAllGames = () => {
    setShopOffersOnly(false);
    setSelectedCategory('Shop Games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewAllOffers = () => {
    setShopOffersOnly(true);
    setSelectedCategory('Shop Games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const offersScrollRef = useRef<HTMLDivElement>(null);
  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const { displayedReviews, avgRating } = useReviewsAndProofs(catalog);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const scrollHorizontal = (ref: RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    const el = ref.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.85, 420);
    el.scrollBy({ left: direction === 'right' ? distance : -distance, behavior: 'smooth' });
  };

  const handleOpenReviews = () => {
    setSelectedCategory('Proofs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getDisplayPrice = (game: Game) => getDbGamePriceStr(game);

  return (
    <div className="space-y-8 sm:space-y-14 md:space-y-20">
      {/* 1. TRENDING / NEW GAMES SECTION */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-4 sm:h-5 bg-emerald-500 rounded-full shrink-0" />
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 shrink-0" />
              <h2 className="text-sm sm:text-xl font-black tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                Trending Games
              </h2>
            </div>
          </div>

          <button
            onClick={handleViewAllGames}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-sm sm:shadow-md hover:shadow-lg cursor-pointer group shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 hide-scrollbar -mx-3 px-3 md:mx-0 md:px-0 md:grid md:grid-cols-4 lg:grid-cols-5 md:gap-5 md:overflow-visible">
          {trendingGames.map((game, idx) => {
            const displayPrice = getDisplayPrice(game);

            return (
              <motion.div
                key={game.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                onClick={() => setSelectedCategory('Game: ' + game.title)}
                className="w-[41vw] sm:w-[185px] md:w-auto shrink-0 snap-start group bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F4EE]">
                  <GameCoverImage
                    title={game.title}
                    customCoverUrl={game.customCoverUrl}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 saturate-[1.1]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                  <PlatformTags platforms={game.categories} tagColors={game.tagColors} />
                </div>

                <div className="p-2.5 sm:p-4 flex flex-col flex-1 justify-between bg-[#FCFBF6]">
                  <div>
                    <h3 className="text-[11px] sm:text-sm font-bold text-[#1F2937] group-hover:text-gray-900 truncate uppercase">
                      {game.title}
                    </h3>
                    <p className="hidden sm:block text-[10px] text-[#6B7280] font-semibold uppercase tracking-wider mt-0.5 truncate">
                      {game.genre || 'PlayStation Edition'}
                    </p>
                  </div>

                  <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-[#E5E7EB]/70 flex items-center justify-between gap-1.5">
                    <div className="flex flex-col">
                      {game.onSale && game.originalPrice && (
                        <span className="text-[9px] sm:text-[10px] text-red-400 line-through font-bold">
                          {game.originalPrice}
                        </span>
                      )}
                      <span className="text-xs sm:text-base font-black text-gray-900">
                        {displayPrice}
                      </span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-[#F5F4EE] border border-[#E5E7EB] text-[#1F2937] group-hover:bg-gray-900 group-hover:text-white transition-colors">
                      View
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 2. EXCLUSIVE OFFERS SECTION */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-4 sm:h-5 bg-amber-500 rounded-full shrink-0" />
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
              <h2 className="text-sm sm:text-xl font-black tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                Exclusive Offers
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollHorizontal(offersScrollRef, 'left')}
              aria-label="Scroll offers left"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#FCFBF6] hover:bg-[#E5E7EB] border border-[#D1D5DB] items-center justify-center text-gray-900 transition-colors cursor-pointer shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollHorizontal(offersScrollRef, 'right')}
              aria-label="Scroll offers right"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#FCFBF6] hover:bg-[#E5E7EB] border border-[#D1D5DB] items-center justify-center text-gray-900 transition-colors cursor-pointer shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleViewAllOffers}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#FCFBF6] hover:bg-gray-900 text-gray-900 hover:text-white border border-[#D1D5DB] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md cursor-pointer group"
            >
              <span>All Offers</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        <div
          ref={offersScrollRef}
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-6 pb-2 sm:pb-4 hide-scrollbar sm:custom-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0"
        >
          {offerGames.map((game, idx) => {
            const { currentPrice: currentNum, crossedOutPrice: origNum, discountPct } = getOfferPricing(game);

            return (
              <motion.div
                key={`offer-${game.title}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={() => setSelectedCategory('Game: ' + game.title)}
                className="w-[66vw] sm:w-[320px] md:w-[340px] lg:w-[360px] shrink-0 snap-start group bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#D1D5DB] rounded-xl sm:rounded-2xl overflow-hidden shadow-sm sm:shadow-md hover:shadow-xl transition-all cursor-pointer flex flex-col"
              >
                <div className="relative h-32 sm:h-48 w-full overflow-hidden bg-[#F5F4EE]">
                  <GameCoverImage
                    title={game.title}
                    customCoverUrl={game.horizontalCoverUrl || game.customCoverUrl}
                    preferHorizontal
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 saturate-[1.15]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                  <PlatformTags platforms={game.categories} tagColors={game.tagColors} />

                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-emerald-500 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow">
                    <Tag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span>Save {discountPct}%</span>
                  </div>

                  <div className="absolute bottom-2 left-3 right-3 sm:bottom-3 sm:left-4 sm:right-4 text-white">
                    <h3 className="text-xs sm:text-lg font-black uppercase tracking-wide truncate drop-shadow">
                      {game.title}
                    </h3>
                  </div>
                </div>

                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                  <div className="hidden sm:block space-y-2">
                    <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-2">
                      {(
                        game.description ||
                        `Special rental deal on ${game.title}. Choose 1, 2, or 3 months Primary or Secondary access with instant QR code setup.`
                      ).replace(/<[^>]*>?/gm, '')}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F5F4EE] border border-[#E5E7EB] text-[#1F2937]">
                        Primary &amp; Secondary
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F5F4EE] border border-[#E5E7EB] text-[#1F2937]">
                        1–3 Months Rent
                      </span>
                    </div>
                  </div>

                  <div className="sm:pt-3 sm:border-t sm:border-[#E5E7EB] flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 sm:gap-2">
                      <span className="text-sm sm:text-xl font-black text-gray-900">₹{currentNum}</span>
                      <span className="text-[10px] sm:text-xs font-bold text-red-400 line-through">₹{origNum}</span>
                    </div>

                    <span className="px-2.5 py-1 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-gray-900 group-hover:bg-emerald-600 text-white text-[9px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors shadow-xs">
                      View Offer
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. CUSTOMER REVIEWS SECTION */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-4 sm:h-5 bg-emerald-500 rounded-full shrink-0" />
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" fill="currentColor" />
              <h2 className="text-sm sm:text-xl font-black tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                Customer Reviews
              </h2>
              <span className="hidden xs:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black shrink-0">
                {avgRating} ★
              </span>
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

        <div
          ref={reviewsScrollRef}
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-5 pb-2 sm:pb-4 hide-scrollbar sm:custom-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0"
        >
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="w-[74vw] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FCFBF6] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs sm:shadow-sm flex flex-col justify-between gap-2.5 sm:gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-black text-gray-900 uppercase tracking-wide truncate">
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
                    className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-[#E5E7EB] bg-[#F5F4EE] cursor-pointer shrink-0"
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
                    className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 hover:underline cursor-pointer"
                  >
                    Write a Review →
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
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
