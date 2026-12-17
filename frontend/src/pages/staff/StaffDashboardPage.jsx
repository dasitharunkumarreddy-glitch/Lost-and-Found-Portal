import { useCallback } from 'react';
import { ArrowRight, Archive, ClipboardCheck, PackageSearch, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import useApiResource from '../../hooks/useApiResource';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ClaimVerificationCard from '../../components/claims/ClaimVerificationCard';

export default function StaffDashboardPage() {
  const loadOverview = useCallback(async () => {
    const [items, claims, archived] = await Promise.all([
      itemService.list(),
      claimService.list(),
      itemService.archived(),
    ]);
    return { items, claims, archived };
  }, []);
  const { data, loading, error, reload } = useApiResource(loadOverview);

  if (loading) return <LoadingState label="Loading the staff overview..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const pending = data.claims.filter((claim) => claim.status === 'pending');
  const pendingRecent = [...pending].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div className="page-stack">
      <section className="welcome-panel welcome-panel--staff"><div><p className="eyebrow">STAFF WORKSPACE</p><h1>Welcome to your review desk.</h1><p>Keep item recovery moving with clear, careful claim reviews.</p></div><span className="welcome-panel__spark"><ShieldCheck size={25} /></span></section>
      <div className="stat-grid">
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--indigo"><PackageSearch size={19} /></span><div><span className="stat-card__label">Current active reports</span><strong>{data.items.length}</strong><small>Active items returned by the API</small></div></article>
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--amber"><ClipboardCheck size={19} /></span><div><span className="stat-card__label">Pending claims</span><strong>{pending.length}</strong><small>Across claims accessible to staff</small></div></article>
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--slate"><Archive size={19} /></span><div><span className="stat-card__label">Archived items</span><strong>{data.archived.length}</strong><small>Archived records returned by the API</small></div></article>
      </div>
      <section className="content-section">
        <div className="section-title-row"><div><p className="eyebrow">NEEDS YOUR REVIEW</p><h2>Pending claims</h2></div><Link className="text-link" to="/staff/claims">Open claim queue <ArrowRight size={15} /></Link></div>
        {pendingRecent.length ? <div className="verification-list">{pendingRecent.map((claim) => <ClaimVerificationCard key={claim._id} claim={claim} showActions={false} />)}</div> : <EmptyState title="The queue is clear" description="No pending claims were returned by the staff claims endpoint." />}
      </section>
      <section className="staff-shortcuts"><Link to="/staff/claims"><span className="staff-shortcuts__icon"><ClipboardCheck size={19} /></span><span><strong>Review all claims</strong><small>Check claimant details and decide on pending requests.</small></span><ArrowRight size={17} /></Link><Link to="/staff/items"><span className="staff-shortcuts__icon staff-shortcuts__icon--blue"><PackageSearch size={19} /></span><span><strong>Manage active reports</strong><small>Search the current item feed and update reports.</small></span><ArrowRight size={17} /></Link></section>
    </div>
  );
}
