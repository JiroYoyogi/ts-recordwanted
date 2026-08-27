import './VinylRecordFilters.css';
import {
  PURCHASE_FILTER_LABELS,
  PURCHASE_FILTERS,
  type GenreFilter,
  type PurchaseFilter,
} from '../types/recordFilters';
import { GENRES } from '../types/record';

interface VinylRecordFiltersProps {
  genreFilter: GenreFilter;
  purchaseFilter: PurchaseFilter;
  onGenreFilterChange: (input: GenreFilter) => void;
  onPurchaseFilterChange: (input: PurchaseFilter) => void;
}

function VinylRecordFilters({
  genreFilter,
  purchaseFilter,
  onGenreFilterChange,
  onPurchaseFilterChange,
}: VinylRecordFiltersProps) {
  return (
    <div className="filters">
      <div className="filter filter-genre">
        <button
          className={genreFilter === 'ALL' ? 'is-active' : undefined}
          type="button"
          onClick={() => onGenreFilterChange('ALL')}
        >
          ALL
        </button>
        {GENRES.map((genre) => (
          <button
            key={genre}
            className={genreFilter === genre ? 'is-active' : undefined}
            type="button"
            onClick={() => onGenreFilterChange(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
      <div className="filter filter-purchased">
        <label>購入完了</label>
        {PURCHASE_FILTERS.map((filter) => (
          <button
            key={filter}
            className={purchaseFilter === filter ? 'is-active' : undefined}
            type="button"
            onClick={() => onPurchaseFilterChange(filter)}
          >
            {PURCHASE_FILTER_LABELS[filter]}
          </button>
        ))}
      </div>
      <div className="filter filter-sort">
        <label htmlFor="sort-order">並び順</label>
        <select id="sort-order" name="sortOrder">
          <option value="artist-asc">アーティスト名 A → Z</option>
          <option value="artist-desc">アーティスト名 Z → A</option>
          <option value="date-asc">登録日 新 → 古</option>
          <option value="date-desc">登録日 古 → 新</option>
        </select>
      </div>
    </div>
  );
}

export default VinylRecordFilters;
