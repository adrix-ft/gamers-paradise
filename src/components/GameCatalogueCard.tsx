import { motion } from 'motion/react';
import { Game } from '../context/StoreContext';
import { formatRupeeAmount, getDbGamePriceStr, getOfferPricing } from '../utils/offers';
import GameCoverImage from './GameCoverImage';
import PlatformTags from './PlatformTags';

interface GameCatalogueCardProps {
  key?: string | number;
  game: Game;
  idx?: number;
  isOfferGame?: boolean;
  showOfferBadge?: boolean;
  showCrossedOfferPrice?: boolean;
  horizontalOnMobile?: boolean;
  onSelect: (title: string) => void;
}

export default function GameCatalogueCard({
  game,
  idx = 0,
  isOfferGame = false,
  showOfferBadge = false,
  showCrossedOfferPrice = false,
  horizontalOnMobile = false,
  onSelect,
}: GameCatalogueCardProps) {
  const displayPrice = getDbGamePriceStr(game);
  const offerPricing = isOfferGame ? getOfferPricing(game) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: (idx % 10) * 0.012 }}
      onClick={() => onSelect(game.title)}
      className={`${
        horizontalOnMobile ? 'w-[41vw] sm:w-[190px] md:w-auto shrink-0 snap-start' : ''
      } group bg-[#FCFBF6] border border-[#E5E7EB] hover:border-[#0B2D5B]/35 rounded-xl sm:rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 shadow-2xs hover:shadow-xl`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F4EE]">
        <GameCoverImage
          title={game.title}
          customCoverUrl={game.customCoverUrl}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 saturate-[1.08]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 via-black/15 to-transparent pointer-events-none" />
        <PlatformTags platforms={game.categories} tagColors={game.tagColors} />

        {(showOfferBadge || game.onSale) && (offerPricing || game.onSale) && (
          <div className="absolute top-2 left-2 z-10">
            <span className="bg-emerald-500 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
              {offerPricing ? `SAVE ${offerPricing.discountPct}%` : 'OFFER'}
            </span>
          </div>
        )}
      </div>

      <div className="p-2 sm:p-3.5 flex flex-col flex-1 justify-between bg-[#FCFBF6]">
        <div>
          <h3 className="text-[10.5px] sm:text-[13px] font-medium text-[#1F2937] group-hover:text-[#0B2D5B] line-clamp-1 uppercase tracking-tight transition-colors">
            {game.title}
          </h3>
          <p className="text-[8.5px] sm:text-[10px] text-[#6B7280] font-semibold tracking-wider uppercase mt-0.5 truncate">
            {game.genre || 'PlayStation Edition'}
          </p>
        </div>

        <div className="mt-1.5 sm:mt-2.5 pt-1.5 sm:pt-2 border-t border-[#E5E7EB]/70 flex items-center justify-between gap-1.5">
          <div className="flex flex-col leading-tight min-w-0">
            {showCrossedOfferPrice && offerPricing ? (
              <span className="text-[8.5px] sm:text-[10px] font-normal text-gray-400 line-through">
                {formatRupeeAmount(offerPricing.crossedOutPrice)}
              </span>
            ) : (
              game.onSale &&
              game.originalPrice && (
                <span className="text-[8.5px] sm:text-[10px] font-normal text-gray-400 line-through">
                  {formatRupeeAmount(game.originalPrice)}
                </span>
              )
            )}
            <span className="inline-flex items-baseline gap-0.5 whitespace-nowrap">
              <span className="text-[11px] sm:text-[15px] font-semibold text-gray-900">
                {formatRupeeAmount(displayPrice)}
              </span>
              <span className="text-[8.5px] sm:text-[11px] font-semibold text-[#6B7280]">
                /month
              </span>
            </span>
          </div>

          <span className="hidden sm:inline-block px-2.5 py-1 rounded-lg bg-[#F5F4EE] border border-[#E5E7EB] text-[#1F2937] group-hover:bg-[#0B2D5B] group-hover:text-white group-hover:border-[#0B2D5B] text-[10px] font-semibold uppercase tracking-wider transition-colors shrink-0">
            View
          </span>
        </div>
      </div>
    </motion.div>
  );
}
