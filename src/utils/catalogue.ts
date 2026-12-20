import { Game } from '../context/StoreContext';
import { getDbGamePriceNum } from './offers';

export const ALPHABET_KEYS = [
  '#',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

export function getFirstLetterBucket(title: string): string {
  const firstChar = title.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(firstChar) ? firstChar : '#';
}

export function sortGamesList(
  games: Game[],
  sortBy: 'az' | 'za' | 'newest' | 'low_high' | 'high_low'
): Game[] {
  return [...games].sort((a, b) => {
    if (sortBy === 'az') return a.title.localeCompare(b.title);
    if (sortBy === 'za') return b.title.localeCompare(a.title);
    if (sortBy === 'low_high') return getDbGamePriceNum(a) - getDbGamePriceNum(b);
    if (sortBy === 'high_low') return getDbGamePriceNum(b) - getDbGamePriceNum(a);

    const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
    const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
    if (dateA !== dateB) return dateB - dateA;
    return a.title.localeCompare(b.title);
  });
}

export function groupGamesByFirstLetter(games: Game[]): Array<[string, Game[]]> {
  const groups = new Map<string, Game[]>();
  for (const game of games) {
    const letter = getFirstLetterBucket(game.title);
    const list = groups.get(letter);
    if (list) list.push(game);
    else groups.set(letter, [game]);
  }
  return Array.from(groups.entries());
}
