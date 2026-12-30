export const GAME_GENRES = [
  'Action-Adventure',
  'Action',
  'RPG',
  'Open World',
  'Shooter',
  'Horror',
  'Soulslike',
  'Sports',
  'Racing',
  'Fighting',
  'Stealth',
  'Survival',
  'Platformer',
  'Story / Drama',
  'Co-op / Multiplayer',
  'Simulation',
  'Strategy',
  'Indie',
] as const;

export function parseGameGenres(genre?: string): string[] {
  if (!genre) return [];
  return genre
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);
}

export function getAvailableGenresFromGames(games: Array<{ genre?: string }>): string[] {
  const seen = new Map<string, string>();
  for (const g of games) {
    for (const raw of parseGameGenres(g.genre)) {
      const key = raw.toLowerCase();
      if (!seen.has(key)) seen.set(key, raw);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function gameMatchesGenre(game: { genre?: string }, selectedGenre: string): boolean {
  if (!selectedGenre || selectedGenre === 'all') return true;
  const target = selectedGenre.toLowerCase();
  return parseGameGenres(game.genre).some((g) => g.toLowerCase() === target);
}
