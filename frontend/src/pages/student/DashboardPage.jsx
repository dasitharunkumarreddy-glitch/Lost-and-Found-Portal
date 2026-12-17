import { useCallback } from 'react';
import { ArrowRight, ClipboardList, Compass, PackageCheck, Plus, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import useApiResource from '../../hooks/useApiResource';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ItemCard from '../../components/items/ItemCard';

function getReporterId(item) {
  return typeof item.reportedBy === 'string' ? item.reportedBy : item.reportedBy?._id;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const loadData = useCallback(async () => {
    const [items, claims] = await Promise.all([itemService.list(), claimService.list()]);
    return { items, claims };
  }, []);
  const { data, loading, error, reload } = useApiResource(loadData);

  if (loading) return <LoadingState label="Loading your campus overview..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const items = data?.items || [];
  const claims = data?.claims || [];
  const myReports = items.filter((item) => getReporterId(item) === user.id);
  const pendingClaims = claims.filter((claim) => claim.status === 'pending').length;
  const recentItems = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div><p className="eyebrow">YOUR CAMPUS COMMUNITY</p><h1>Welcome back, {user.name.split(' ')[0]}.</h1><p>Let&apos;s help something find its way home today.</p></div>
        <span className="welcome-panel__spark"><Sparkles size={25} /></span>
      </section>
      <div className="stat-grid">
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--indigo"><Compass size={19} /></span><div><span className="stat-card__label">Active campus reports</span><strong>{items.length}</strong><small>Available to signed-in members</small></div></article>
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--blue"><PackageCheck size={19} /></span><div><span className="stat-card__label">My active reports</span><strong>{myReports.length}</strong><small>From the current active feed</small></div></article>
        <article className="stat-card"><span className="stat-card__icon stat-card__icon--amber"><ClipboardList size={19} /></span><div><span className="stat-card__label">My pending claims</span><strong>{pendingClaims}</strong><small>{claims.length} total claims</small></div></article>
      </div>
      <section className="quick-actions">
        <div><p className="eyebrow">QUICK ACTIONS</p><h2>What would you like to do?</h2></div>
        <div className="quick-actions__buttons">
          <Link className="button button--primary" to="/items/new?type=lost"><Plus size={16} /> Report lost item</Link>
          <Link className="button button--secondary" to="/items/new?type=found"><Plus size={16} /> Report found item</Link>
          <Link className="button button--ghost" to="/items"><Search size={16} /> Browse reports</Link>
        </div>
      </section>
      <section className="content-section">
        <div className="section-title-row"><div><p className="eyebrow">FRESH ON CAMPUS</p><h2>Recently reported</h2></div><Link className="text-link" to="/items">Browse all <ArrowRight size={15} /></Link></div>
        {recentItems.length ? <div className="item-grid">{recentItems.map((item) => <ItemCard item={item} key={item._id} />)}</div> : <EmptyState title="No active reports just yet" description="Be the first to share a report with your campus community." action={<Link className="button button--primary button--small" to="/items/new?type=lost">Create a report</Link>} />}
      </section>
      <div className="dashboard-columns">
        <section className="content-section">
          <div className="section-title-row"><div><p className="eyebrow">YOUR REPORTS</p><h2>My active items</h2></div><Link className="text-link" to="/my-reports">See all <ArrowRight size={15} /></Link></div>
          {myReports.length ? <div className="compact-list">{myReports.slice(0, 3).map((item) => <Link className="compact-row" to={`/items/${item._id}`} key={item._id}><span className={`compact-row__mark compact-row__mark--${item.type}`}><PackageCheck size={16} /></span><span className="compact-row__copy"><strong>{item.title}</strong><small>{item.category} · {item.location}</small></span><ArrowRight size={16} /></Link>)}</div> : <EmptyState title="Your reports will show up here" description="Reports you create appear once they are available in the active feed." />}
        </section>
        <section className="content-section">
          <div className="section-title-row"><div><p className="eyebrow">OWNERSHIP CLAIMS</p><h2>My claims</h2></div><Link className="text-link" to="/claims">See all <ArrowRight size={15} /></Link></div>
          {claims.length ? <div className="compact-list">{[...claims].slice(0, 3).map((claim) => <Link className="compact-row" to={`/claims/${claim._id}`} key={claim._id}><span className="compact-row__mark compact-row__mark--claim"><ClipboardList size={16} /></span><span className="compact-row__copy"><strong>{claim.item?.title || 'Item claim'}</strong><small>{claim.status} · {claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : 'Date unavailable'}</small></span><ArrowRight size={16} /></Link>)}</div> : <EmptyState title="No claims submitted" description="When you recognize an item reported as found, submit a claim for staff review." />}
        </section>
      </div>
    </div>
  );
}
