export type Genre = 'HIP HOP' | 'R&B' | 'SOUL' | 'FUNK' | 'OTHERS';

export type WantLevel = 1 | 2 | 3;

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
