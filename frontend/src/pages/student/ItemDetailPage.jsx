import { useCallback, useState } from 'react';
import { ArrowLeft, CalendarDays, Edit3, MapPin, ShieldCheck, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import { useAuth } from '../../hooks/useAuth';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import getCategoryIcon from '../../utils/categoryIcon';

function reporterId(item) {
  return typeof item.reportedBy === 'string' ? item.reportedBy : item.reportedBy?._id;
}

export default function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const loadDetails = useCallback(async () => {
    const item = await itemService.get(id);
    const claims = item.type === 'found' && item.status === 'active' && reporterId(item) !== user.id
      ? await claimService.list()
      : [];
    return { item, claims };
  }, [id, user.id]);
  const { data, loading, error, reload } = useApiResource(loadDetails);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      await itemService.remove(id);
      toast.success('Report removed from the active listings.');
      navigate('/items', { replace: true });
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) return <LoadingState label="Loading item details..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { item, claims } = data;
  const isOwner = reporterId(item) === user.id;
  const canManage = isOwner || user.role === 'staff';
  const hasClaim = claims.some((claim) => (typeof claim.item === 'string' ? claim.item : claim.item?._id) === item._id);
  const categoryIcon = getCategoryIcon(item.category, 34, 1.6);
  const reportedDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Date unavailable';

  return (
    <div className="page-stack">
      <Link className="back-link" to="/items"><ArrowLeft size={16} /> Back to active items</Link>
      <PageHeader eyebrow={`${item.category} · ${item.type} report`} title={item.title} description="Item details shared with your campus community." action={<div className="item-detail__badges"><StatusBadge status={item.type} kind="type" /><StatusBadge status={item.status} /></div>} />
      <div className="detail-layout">
        <article className="detail-card">
          <div className="detail-card__icon">{categoryIcon}</div>
          <h2>About this item</h2>
          <p className="detail-card__description">{item.description}</p>
          <div className="detail-facts"><div><MapPin size={17} /><span><small>Last seen / found</small><strong>{item.location}</strong></span></div><div><CalendarDays size={17} /><span><small>Reported</small><strong>{reportedDate}</strong></span></div><div>{getCategoryIcon(item.category, 17)}<span><small>Category</small><strong>{item.category}</strong></span></div></div>
          {item.reportedBy?.name && <p className="detail-card__reporter">Shared by <strong>{item.reportedBy.name}</strong></p>}
        </article>
        <aside className="detail-sidebar">
          {item.type === 'found' && item.status === 'active' && !isOwner && !hasClaim && (
            <section className="action-panel"><span className="action-panel__icon"><ShieldCheck size={20} /></span><h2>Think it belongs to you?</h2><p>Tell campus staff what makes you recognize this item. They&apos;ll review your claim.</p><Link className="button button--primary button--full" to={`/items/${item._id}/claim`}>Submit an ownership claim</Link></section>
          )}
          {item.type === 'found' && hasClaim && <section className="action-panel"><span className="action-panel__icon"><ShieldCheck size={20} /></span><h2>You&apos;ve submitted a claim</h2><p>Follow its review status from your claims page.</p><Link className="button button--secondary button--full" to="/claims">View my claims</Link></section>}
          {canManage && item.status === 'active' && <section className="action-panel"><h2>Manage report</h2><p>{isOwner ? 'This report is yours to update or remove.' : 'Staff can manage active reports.'}</p><div className="detail-actions"><Link className="button button--secondary button--full" to={`/items/${item._id}/edit`}><Edit3 size={16} /> Edit report</Link><button className="button button--danger-outline button--full" type="button" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Remove report</button></div></section>}
          {item.type === 'lost' && <section className="info-panel"><strong>Recognize this item?</strong><p>Contact the person who reported it through your campus&apos;s usual channels. Contact details aren&apos;t shared by this portal.</p></section>}
        </aside>
      </div>
      {confirmDelete && <ConfirmDialog title="Remove this report?" description="It will no longer appear in the active listings. This action cannot be undone from the portal." confirmLabel="Remove report" destructive busy={deleting} onCancel={() => setConfirmDelete(false)} onConfirm={remove} />}
    </div>
  );
}
