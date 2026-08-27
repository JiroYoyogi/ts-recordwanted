import type { VinylRecord } from '../types/record';
import type { GenreFilter, PurchaseFilter } from '../types/recordFilters';

export function filterVinylRecords(
  records: VinylRecord[],
  genreFilter: GenreFilter,
  purchaseFilter: PurchaseFilter,
): VinylRecord[] {
  return records.filter((record) => {
    const matchesGenre = genreFilter === 'ALL' || record.genre === genreFilter;

    const matchesPurchase =
      purchaseFilter === 'ALL' ||
      (purchaseFilter === 'PURCHASED' ? record.purchased : !record.purchased);

    return matchesGenre && matchesPurchase;
  });
}
