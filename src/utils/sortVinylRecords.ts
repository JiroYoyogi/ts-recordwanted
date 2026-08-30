import type { VinylRecord } from '../types/record';
import type { SortOrders } from '../types/recordSorter';

export function sortVinylRecords(
  records: VinylRecord[],
  sortType: SortOrders,
): VinylRecord[] {
  switch (sortType) {
    // 小 → 大
    case 'artist-asc':
      return records.toSorted((a, b) => {
        return a.artist.localeCompare(b.artist, 'ja');
      });

    case 'artist-desc':
      return records.toSorted((b, a) => {
        return a.artist.localeCompare(b.artist, 'ja');
      });

    case 'date-asc':
      return records.toSorted((a, b) => {
        return a.createdAt.localeCompare(b.createdAt);
      });
    case 'date-desc':
      return records.toSorted((b, a) => {
        return a.createdAt.localeCompare(b.createdAt);
      });
  }
}
