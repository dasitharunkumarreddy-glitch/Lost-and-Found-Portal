import { Search, SlidersHorizontal, X } from 'lucide-react';

export default function ItemFilters({ search, onSearch, category, onCategory, type, onType, categories, showType = true }) {
  const hasFilters = search || category !== 'all' || (showType && type !== 'all');
  return (
    <div className="filters-bar">
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search items</span>
        <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search title, details, or location" />
        {search && <button className="icon-button search-field__clear" type="button" aria-label="Clear search" onClick={() => onSearch('')}><X size={15} /></button>}
      </label>
      <div className="filters-bar__selects">
        <label className="select-field">
          <SlidersHorizontal size={16} />
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={(event) => onCategory(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
          </select>
        </label>
        {showType && (
          <label className="select-field">
            <span className="sr-only">Filter by report type</span>
            <select value={type} onChange={(event) => onType(event.target.value)}>
              <option value="all">All reports</option>
              <option value="lost">Lost items</option>
              <option value="found">Found items</option>
            </select>
          </label>
        )}
      </div>
      {hasFilters && <button className="filters-reset" type="button" onClick={() => { onSearch(''); onCategory('all'); if (showType) onType('all'); }}>Clear filters</button>}
    </div>
  );
}
