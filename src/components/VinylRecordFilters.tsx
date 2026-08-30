import './VinylRecordFilters.css';
import {
  PURCHASE_FILTER_LABELS,
  PURCHASE_FILTERS,
  type GenreFilter,
  type PurchaseFilter,
} from '../types/recordFilters';
import { GENRES } from '../types/record';
import {
  SORT_ORDERS,
  SORT_ORDERS_LABELS,
  isSortOrder,
  type SortOrders,
} from '../types/recordSorter';
interface VinylRecordFiltersProps {
  sortOrder: SortOrders;
  genreFilter: GenreFilter;
  purchaseFilter: PurchaseFilter;
  onGenreFilterChange: (input: GenreFilter) => void;
  onPurchaseFilterChange: (input: PurchaseFilter) => void;
  onSortOrderChange: (input: SortOrders) => void;
}

function VinylRecordFilters({
  sortOrder,
  genreFilter,
  purchaseFilter,
  onGenreFilterChange,
  onPurchaseFilterChange,
  onSortOrderChange,
}: VinylRecordFiltersProps) {
  return (
    <div className="filters">
      <div className="filter filter-genre">
        <button
          className={genreFilter === 'ALL' ? 'is-active' : undefined}
          aria-pressed={genreFilter === 'ALL'}
          type="button"
          onClick={() => onGenreFilterChange('ALL')}
        >
          ALL
        </button>
        {GENRES.map((genre) => (
          <button
            key={genre}
            className={genreFilter === genre ? 'is-active' : undefined}
            aria-pressed={genreFilter === genre}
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
            aria-pressed={purchaseFilter === filter}
            type="button"
            onClick={() => onPurchaseFilterChange(filter)}
          >
            {PURCHASE_FILTER_LABELS[filter]}
          </button>
        ))}
      </div>
      <div className="filter filter-sort">
        <label htmlFor="sort-order">並び順</label>
        <select
          id="sort-order"
          name="sortOrder"
          value={sortOrder}
          onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
            const value = event.target.value;
            if (isSortOrder(value)) {
              onSortOrderChange(value);
            }
          }}
        >
          {SORT_ORDERS.map((type) => (
            <option key={type} value={type}>
              {SORT_ORDERS_LABELS[type]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default VinylRecordFilters;
