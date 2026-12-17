import { useCallback, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { itemService } from '../../services/itemService';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ItemCard from '../../components/items/ItemCard';

const EMPTY_ITEMS = [];

export default function ArchivedItemsPage() {
  const loadItems = useCallback(() => itemService.archived(), []);
  const { data, loading, error, reload } = useApiResource(loadItems);
  const [search, setSearch] = useState('');
  const items = data ?? EMPTY_ITEMS;
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => !term || [item.title, item.description, item.category, item.location].some((value) => value?.toLowerCase().includes(term)));
  }, [items, search]);

  return (
    <div className="page-stack">
      <PageHeader eyebrow="STAFF WORKSPACE" title="Archived items" description="Items returned by the staff-only archived-items endpoint. Archived reports are not included in the active item feed." />
      <div className="filters-bar"><label className="search-field"><Search size={18} /><span className="sr-only">Search archived items</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search archived reports" /></label></div>
      {loading ? <LoadingState label="Loading archived items..." /> : error ? <ErrorState message={error} onRetry={reload} /> : visible.length ? <><p className="results-caption">{visible.length} archived records returned by the API. Archived item details cannot be fetched through the current API.</p><div className="item-grid">{visible.map((item) => <ItemCard item={item} key={item._id} detailsUnavailable />)}</div></> : <EmptyState title={items.length ? 'No archived items match' : 'No archived items returned'} description={items.length ? 'Try another search term.' : 'Items are archived automatically after 30 days when they remain unclaimed.'} />}
    </div>
  );
}
