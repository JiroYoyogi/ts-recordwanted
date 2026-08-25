export const GENRES = ['HIP HOP', 'R&B', 'SOUL', 'FUNK', 'OTHERS'] as const;
// 'HIP HOP' | 'R&B' | 'SOUL' | 'FUNK' | 'OTHERS'
export type Genre = (typeof GENRES)[number];

export const WANT_LEVELS = [1, 2, 3] as const;
// 1 | 2 | 3
export type WantLevel = (typeof WANT_LEVELS)[number];

export interface VinylRecord {
  id: string;
  artist: string;
  title: string;
  purchased: boolean;
  genre: Genre;
  level: WantLevel;
  youtubeUrl: string;
  createdAt: string;
  updatedAt: string;
}

// フォーム利用者はIDや日時を入力しない
export type CreateVinylRecordInput = Omit<
  VinylRecord,
  'id' | 'purchased' | 'createdAt' | 'updatedAt'
>;

export function isGenre(value: string): value is Genre {
  return GENRES.some((genre) => genre === value);
}

export function isWantLevel(value: number): value is WantLevel {
  return WANT_LEVELS.some((level) => level === value);
}
