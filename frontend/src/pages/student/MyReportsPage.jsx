import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { itemService } from '../../services/itemService';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ItemCard from '../../components/items/ItemCard';
import ItemFilters from '../../components/items/ItemFilters';

function reporterId(item) {
  return typeof item.reportedBy === 'string' ? item.reportedBy : item.reportedBy?._id;
}

export default function MyReportsPage() {
  const { user } = useAuth();
  const loadItems = useCallback(() => itemService.list(), []);
  const { data, loading, error, reload } = useApiResource(loadItems);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const mine = (data || []).filter((item) => reporterId(item) === user.id);
  const categories = useMemo(() => [...new Set(mine.map((item) => item.category).filter(Boolean))].sort(), [mine]);
  const filtered = mine.filter((item) => {
    const term = search.trim().toLowerCase();
    return (!term || [item.title, item.description, item.category, item.location].some((value) => value?.toLowerCase().includes(term))) &&
      (category === 'all' || item.category === category) && (type === 'all' || item.type === type);
  });

  return (
    <div className="page-stack">
      <PageHeader eyebrow="YOUR ACTIVITY" title="My active reports" description="Reports you submitted that are currently available in the active campus feed." action={<Link className="button button--primary" to="/items/new?type=lost"><Plus size={16} /> New report</Link>} />
      <ItemFilters {...{ search, onSearch: setSearch, category, onCategory: setCategory, type, onType: setType, categories }} />
      {loading ? <LoadingState label="Loading your reports..." /> : error ? <ErrorState message={error} onRetry={reload} /> : filtered.length ? <><p className="results-caption">{filtered.length} active {filtered.length === 1 ? 'report' : 'reports'} · items outside the active feed are not returned by the API</p><div className="item-grid">{filtered.map((item) => <ItemCard item={item} key={item._id} />)}</div></> : <EmptyState title={mine.length ? 'No reports match those filters' : 'No active reports of yours'} description={mine.length ? 'Try broadening your search or clearing the filters.' : 'Your reports will appear here while they remain in the active feed.'} action={!mine.length && <Link className="button button--primary button--small" to="/items/new?type=lost">Create a report</Link>} />}
    </div>
  );
}
