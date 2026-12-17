import { useCallback, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { claimService } from '../../services/claimService';
import { useAuth } from '../../hooks/useAuth';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ClaimCard from '../../components/claims/ClaimCard';

const filters = ['all', 'pending', 'approved', 'rejected', 'withdrawn'];
const EMPTY_CLAIMS = [];

export default function MyClaimsPage() {
  const { user } = useAuth();
  const loadClaims = useCallback(() => claimService.list(), []);
  const { data, loading, error, reload } = useApiResource(loadClaims);
  const [status, setStatus] = useState('all');
  const claims = data ?? EMPTY_CLAIMS;
  const visible = useMemo(() => status === 'all' ? claims : claims.filter((claim) => claim.status === status), [claims, status]);

  if (user.role === 'staff') return <Navigate to="/staff/claims" replace />;
  return (
    <div className="page-stack">
      <PageHeader eyebrow="YOUR ACTIVITY" title="My claims" description="Follow ownership claims you’ve submitted and see their review status." />
      <div className="status-filter" aria-label="Filter claims by status">
        {filters.map((filter) => <button key={filter} type="button" className={`filter-chip${status === filter ? ' filter-chip--active' : ''}`} onClick={() => setStatus(filter)}>{filter === 'all' ? 'All claims' : filter}</button>)}
      </div>
      {loading ? <LoadingState label="Loading your claims..." /> : error ? <ErrorState message={error} onRetry={reload} /> : visible.length ? <div className="claim-grid">{visible.map((claim) => <ClaimCard claim={claim} key={claim._id} />)}</div> : <EmptyState title={claims.length ? 'No claims in this status' : 'No claims submitted yet'} description={claims.length ? 'Choose another status to see more of your claims.' : 'When you recognize an item reported as found, submit a claim for staff review.'} />}
    </div>
  );
}
