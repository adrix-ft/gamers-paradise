import { useState, useEffect } from 'react';
import { useStore, matchesPlatform, isGameAvailable } from '../context/StoreContext';
import { formatRupeeAmount } from '../utils/offers';
import { FALLBACK_COVER_SVG, getGameCoverUrl } from '../utils/image';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import PlatformTags from './PlatformTags';

export default function Hero() {
  const { catalog, heroOrder, catalogLoaded, setSelectedCategory } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);

  // 1. Initial filter: Must be available, showInHero AND match PlayStation from our database
  let heroGames = catalog.filter(game => {
    if (!isGameAvailable(game)) return false;
    if (!game.showInHero) return false;
    if (!matchesPlatform(game.categories, 'PS')) return false;
    return true;
  });

  // 2. Fallback logic: grab top 5 available PlayStation games on sale from our database
  if (heroGames.length === 0) {
    heroGames = catalog.filter(game => {
      if (!isGameAvailable(game)) return false;
      if (!matchesPlatform(game.categories, 'PS')) return false;
      return true;
    }).sort((a, b) => (b.onSale ? 1 : 0) - (a.onSale ? 1 : 0)).slice(0, 5);
  }

  // 3. Independent Hero Ordering
  heroGames.sort((a, b) => {
    const idxA = heroOrder.indexOf(a.title);
    const idxB = heroOrder.indexOf(b.title);
    
    // If both are found in heroOrder, sort by their index
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    // If only one is found, prioritize the one that's in heroOrder
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    
    // Fallback: Default Hardcoded priority if they aren't in heroOrder yet
    const priorityTitles = ['God of War', 'God of War Ragnarök', "Marvel's Spider-Man 2", 'Ghost of Tsushima'];
    const pIdxA = priorityTitles.indexOf(a.title);
    const pIdxB = priorityTitles.indexOf(b.title);
    if (pIdxA !== -1 && pIdxB !== -1) return pIdxA - pIdxB;
    if (pIdxA !== -1) return -1;
    if (pIdxB !== -1) return 1;
    
    return 0;
  });

  useEffect(() => {
    if (heroGames.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroGames.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeIndex, heroGames.length]);

  if (!catalogLoaded && heroGames.length === 0) {
    return (
      <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 pt-3 sm:pt-6 md:pt-8 pb-2 sm:pb-4">
        <div className="flex flex-col lg:flex-row gap-0 bg-[#FCFBF6] rounded-xl sm:rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-lg sm:shadow-2xl w-full animate-pulse h-[260px] sm:h-[350px] lg:h-[400px]">
           {/* Left Image Skeleton */}
           <div className="w-full lg:w-2/3 h-full bg-[#F5F4EE] relative overflow-hidden hidden lg:block">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
           </div>
           {/* Right Content Skeleton */}
           <div className="w-full lg:w-1/3 bg-[#FCFBF6] p-6 lg:p-8 flex flex-col justify-center gap-4 relative">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
             <div className="h-4 bg-[#E5E7EB] rounded-md w-1/4"></div>
             <div className="h-8 bg-[#E5E7EB] rounded-md w-3/4"></div>
             <div className="space-y-2 mt-2">
               <div className="h-3 bg-[#E5E7EB] rounded-md w-full"></div>
               <div className="h-3 bg-[#E5E7EB] rounded-md w-5/6"></div>
               <div className="h-3 bg-[#E5E7EB] rounded-md w-4/6"></div>
             </div>
             <div className="flex gap-2 mt-4">
               <div className="h-6 bg-[#E5E7EB] rounded-md w-16"></div>
               <div className="h-6 bg-[#E5E7EB] rounded-md w-24"></div>
             </div>
             <div className="flex items-center justify-between mt-auto pt-6">
               <div className="h-8 bg-[#E5E7EB] rounded-md w-1/3"></div>
               <div className="h-10 bg-[#E5E7EB] rounded-xl w-1/3"></div>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (heroGames.length === 0) return null;

  const safeIndex = activeIndex >= heroGames.length ? 0 : activeIndex;
  const activeGame = heroGames[safeIndex];

  return (
    <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 pt-3 sm:pt-6 md:pt-8 pb-2 sm:pb-4">
      
      <div className="flex flex-col lg:flex-row gap-0 bg-[#FCFBF6] rounded-xl sm:rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-lg sm:shadow-2xl w-full">
        
        {/* Left: 16:9 Banner */}
        <div className="w-full lg:w-2/3 aspect-video relative group overflow-hidden bg-[#F5F4EE]">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeGame.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0 bg-cover bg-center"
              style={{ 
                backgroundImage: `url('${
                  activeGame.horizontalCoverUrl || 
                  (activeGame.customCoverUrl?.includes('library_600x900') 
                    ? activeGame.customCoverUrl.replace(/library_600x900(_2x)?\.jpg/, 'header.jpg')
                    : (activeGame.customCoverUrl || getGameCoverUrl(activeGame.title)))
                }'), url('${FALLBACK_COVER_SVG}')` 
              }}
            />
          </AnimatePresence>
          {/* subtle inner shadow to frame the image nicely without a harsh overlay */}
          <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] pointer-events-none" />
          
          <PlatformTags platforms={activeGame.categories} tagColors={activeGame.tagColors} />
          
          <button 
            onClick={() => setActiveIndex((prev) => (prev - 1 + heroGames.length) % heroGames.length)}
            aria-label="Previous featured game"
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F5F4EE]/85 border border-[#D1D5DB]/70 flex items-center justify-center text-gray-900 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-white shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>
          
          <button 
            onClick={() => setActiveIndex((prev) => (prev + 1) % heroGames.length)}
            aria-label="Next featured game"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F5F4EE]/85 border border-[#D1D5DB]/70 flex items-center justify-center text-gray-900 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-white shadow-md cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Right: Game Details */}
        <div className="w-full lg:w-1/3 p-3 sm:p-6 lg:p-8 flex flex-col justify-between relative bg-[#FCFBF6] overflow-hidden">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeGame.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col h-full justify-between"
            >
              <div className="sm:min-h-[180px] flex flex-col justify-start">
                <div className="hidden sm:inline-block px-3 py-1 mb-3 rounded-full bg-[#E5E7EB]/60 border border-[#D1D5DB]/40 text-[#1F2937] text-[10px] font-medium tracking-widest uppercase self-start shadow-sm shrink-0">
                  {activeGame.onSale ? 'Trending Now' : 'Featured'}
                </div>
                <h2 className="text-[15px] sm:text-2xl font-bold text-gray-900 uppercase tracking-wide sm:tracking-wider mb-1 sm:drop-shadow-md line-clamp-1">
                  {activeGame.title}
                </h2>
                <p className="hidden sm:block text-[#4B5563] text-[10px] font-semibold tracking-widest uppercase mb-2 shrink-0">
                  EXPERIENCE THE JOURNEY
                </p>
                <p className="hidden sm:line-clamp-3 text-[#4B5563] text-xs sm:text-sm leading-relaxed">
                  {(activeGame.description || 'Dive into an unforgettable adventure.').replace(/<[^>]*>?/gm, '')}
                </p>
              </div>
              
              <div className="pt-2 sm:pt-4 mt-auto flex sm:block items-center justify-between gap-3">
                {(() => {
                  const isAvailablePS = activeGame.categories?.some(c => c.includes('PS'));
                  const showPSPrice = isAvailablePS && activeGame.variants && activeGame.variants.length > 0;
                  const displayPrice = showPSPrice ? activeGame.variants![0].price : (activeGame.rentPrice || activeGame.price);
                  const displayOriginalPrice = showPSPrice
                    ? (activeGame.variants![0].originalPrice || (activeGame.onSale ? activeGame.originalPrice : undefined))
                    : (activeGame.onSale ? activeGame.originalPrice : undefined);
                  
                  return (
                    <div className="flex items-baseline gap-1.5 sm:gap-2 sm:mb-4 shrink-0 flex-wrap">
                      {displayOriginalPrice && (
                        <span className="text-[10px] sm:text-xs font-normal text-gray-400 line-through decoration-gray-400/70">
                          {formatRupeeAmount(displayOriginalPrice)}
                        </span>
                      )}
                      <span className="inline-flex items-baseline gap-0.5 whitespace-nowrap">
                        <span className="text-base sm:text-3xl font-bold text-gray-900">
                          {formatRupeeAmount(displayPrice)}
                        </span>
                        <span className="text-[10px] sm:text-sm font-semibold text-[#6B7280]">
                          /month
                        </span>
                      </span>
                    </div>
                  );
                })()}
                
                <div className="flex gap-2 flex-1 sm:flex-none max-w-[170px] sm:max-w-none">
                  <button
                    onClick={() => setSelectedCategory('Game: ' + activeGame.title)}
                    className="flex-1 py-2 sm:py-3.5 px-2.5 sm:px-3 rounded-xl bg-gray-900 hover:bg-[#0B2D5B] border border-transparent text-white font-bold transition-all shadow-md sm:shadow-[0_8px_20px_rgba(0,0,0,0.15)] flex items-center justify-center gap-1.5 sm:gap-2 uppercase tracking-wider text-[10px] sm:text-sm cursor-pointer group hover:-translate-y-0.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:scale-110 transition-transform" />
                    <span>Rent Now</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-2.5 pt-2.5 sm:mt-4 sm:pt-4 border-t border-[#E5E7EB]/60">
            {heroGames.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${idx === safeIndex ? 'bg-gray-900 w-5 sm:w-6' : 'bg-gray-300 w-1.5 sm:w-2 hover:bg-gray-400'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
