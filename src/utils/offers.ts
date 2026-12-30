import { Game } from '../context/StoreContext';

export function getDbGamePriceStr(game: Game): string {
  if (game.variants && game.variants.length > 0 && game.variants[0].price) {
    return game.variants[0].price;
  }
  return game.rentPrice || game.price || '0';
}

export function getDbGamePriceNum(game: Game): number {
  return parseInt(getDbGamePriceStr(game).replace(/[^0-9]/g, ''), 10) || 0;
}

export function formatRupeeAmount(val?: string | number): string {
  const num =
    typeof val === 'number'
      ? Math.round(val)
      : parseInt(String(val || '').replace(/[^0-9]/g, ''), 10) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatMonthlyPrice(val?: string | number): string {
  return `${formatRupeeAmount(val)}/month`;
}

function hashTitle(title: string): number {
  let h = 2166136261;
  for (let i = 0; i < title.length; i++) {
    h ^= title.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Selects Exclusive Offer games from the database list:
 * includes any `onSale` games plus a deterministic spread of other DB games
 * so "Exclusive Offers" and "View All Offers" always show rich offers.
 */
export function selectExclusiveOfferGames(dbGames: Game[], limit = 15): Game[] {
  const onSale = dbGames.filter((g) => g.onSale);
  const rest = dbGames
    .filter((g) => !g.onSale && getDbGamePriceNum(g) > 0)
    .sort((a, b) => {
      // Prioritize games with covers, then deterministic pseudo-random hash
      const coverDiff = (b.customCoverUrl ? 1 : 0) - (a.customCoverUrl ? 1 : 0);
      if (coverDiff !== 0) return coverDiff;
      return hashTitle(a.title) - hashTitle(b.title);
    });

  return [...onSale, ...rest].slice(0, Math.max(limit, onSale.length));
}

/**
 * Keeps the exact DB price as the offer price, and generates a higher
 * crossed-out price for display when no higher `originalPrice` exists.
 */
export function getOfferPricing(game: Game): {
  currentPrice: number;
  crossedOutPrice: number;
  discountPct: number;
} {
  const currentPrice = getDbGamePriceNum(game) || 199;
  const dbOrig = parseInt((game.originalPrice || '').replace(/[^0-9]/g, ''), 10) || 0;

  let crossedOutPrice = dbOrig > currentPrice ? dbOrig : 0;
  if (!crossedOutPrice) {
    // Deterministic uplift between 40% and 65% rounded to clean retail ending
    const upliftPct = 40 + (hashTitle(game.title) % 26); // 40..65%
    const raw = Math.round((currentPrice * (100 + upliftPct)) / 100);
    crossedOutPrice = Math.max(currentPrice + 100, Math.ceil(raw / 50) * 50 - 1);
  }

  const discountPct = Math.round(((crossedOutPrice - currentPrice) / crossedOutPrice) * 100);
  return { currentPrice, crossedOutPrice, discountPct };
}
