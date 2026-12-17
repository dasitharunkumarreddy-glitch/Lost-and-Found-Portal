import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { itemService } from '../../services/itemService';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ItemCard from '../../components/items/ItemCard';
import ItemFilters from '../../components/items/ItemFilters';

const EMPTY_ITEMS = [];

export default function ItemsPage() {
  const loadItems = useCallback(() => itemService.list(), []);
  const { data, loading, error, reload } = useApiResource(loadItems);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const items = data ?? EMPTY_ITEMS;
  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(), [items]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTerm = !term || [item.title, item.description, item.category, item.location].some((value) => value?.toLowerCase().includes(term));
      return matchesTerm && (category === 'all' || item.category === category) && (type === 'all' || item.type === type);
    });
  }, [items, search, category, type]);

  return (
    <div className="page-stack">
      <PageHeader eyebrow="CAMPUS COMMUNITY" title="Browse items" description="Explore active reports shared by students and staff." action={<Link className="button button--primary" to="/items/new?type=lost"><Plus size={16} /> Report an item</Link>} />
      <ItemFilters {...{ search, onSearch: setSearch, category, onCategory: setCategory, type, onType: setType, categories }} />
      {loading ? <LoadingState label="Loading active reports..." /> : error ? <ErrorState message={error} onRetry={reload} /> : filtered.length ? <><p className="results-caption">{filtered.length} {filtered.length === 1 ? 'report' : 'reports'} shown from the active campus feed</p><div className="item-grid">{filtered.map((item) => <ItemCard item={item} key={item._id} />)}</div></> : <EmptyState title={items.length ? 'No reports match those filters' : 'No active reports right now'} description={items.length ? 'Try another search or clear the selected filters.' : 'Check back soon, or share a report to get the community started.'} action={items.length ? <button className="button button--secondary button--small" type="button" onClick={() => { setSearch(''); setCategory('all'); setType('all'); }}>Clear filters</button> : <Link className="button button--primary button--small" to="/items/new?type=lost">Create a report</Link>} />}
    </div>
  );
}
