import './VinylRecordFilters.css';

function VinylRecordFilters() {
  return (
    <div className="filters">
      <div className="filter filter-genre">
        <button className="is-active" type="button">
          ALL
        </button>
        <button type="button">HIP HOP</button>
        <button type="button">R&B</button>
        <button type="button">SOUL</button>
        <button type="button">FUNK</button>
        <button type="button">OTHERS</button>
      </div>
      <div className="filter filter-purchased">
        <label>購入完了</label>
        <button className="is-active" type="button">
          未
        </button>
        <button type="button">済</button>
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
