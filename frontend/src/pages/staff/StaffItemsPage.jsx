import { useCallback, useMemo, useState } from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { itemService } from '../../services/itemService';
import { getApiErrorMessage } from '../../services/errors';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ItemCard from '../../components/items/ItemCard';
import ItemFilters from '../../components/items/ItemFilters';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_ITEMS = [];

export default function StaffItemsPage() {
  const loadItems = useCallback(() => itemService.list(), []);
  const { data, loading, error, reload } = useApiResource(loadItems);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const items = data ?? EMPTY_ITEMS;
  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(), [items]);
  const visible = items.filter((item) => {
    const term = search.trim().toLowerCase();
    return (!term || [item.title, item.description, item.category, item.location, item.reportedBy?.name].some((value) => value?.toLowerCase().includes(term))) &&
      (category === 'all' || item.category === category) && (type === 'all' || item.type === type);
  });

  const remove = async () => {
    setDeleting(true);
    try {
      await itemService.remove(target._id);
      toast.success('Report removed from the active feed.');
      setTarget(null);
      await reload();
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
      setTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-stack">
      <PageHeader eyebrow="STAFF WORKSPACE" title="Manage active reports" description="Review and update items returned by the active feed. Item permissions are still enforced by the backend." />
      <ItemFilters {...{ search, onSearch: setSearch, category, onCategory: setCategory, type, onType: setType, categories }} />
      {loading ? <LoadingState label="Loading active reports..." /> : error ? <ErrorState message={error} onRetry={reload} /> : visible.length ? <><p className="results-caption">{visible.length} active reports returned by the API</p><div className="item-grid">{visible.map((item) => <ItemCard item={item} key={item._id} actions={<div className="item-card__staff-actions"><Link className="button button--secondary button--small" to={`/items/${item._id}/edit`}><Edit3 size={14} /> Edit</Link><button className="button button--danger-outline button--small" type="button" onClick={() => setTarget(item)} aria-label={`Remove ${item.title}`}><Trash2 size={14} /></button></div>} />)}</div></> : <EmptyState title={items.length ? 'No matching reports' : 'No active reports'} description={items.length ? 'Try changing your search or filters.' : 'There are no active items available from the API right now.'} />}
      {target && <ConfirmDialog title="Remove this report?" description={`“${target.title}” will no longer appear in the active item feed.`} confirmLabel="Remove report" destructive busy={deleting} onCancel={() => setTarget(null)} onConfirm={remove} />}
    </div>
  );
}
