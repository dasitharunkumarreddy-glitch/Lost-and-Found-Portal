import { useCallback, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { claimService } from '../../services/claimService';
import { getApiErrorMessage } from '../../services/errors';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ClaimVerificationCard from '../../components/claims/ClaimVerificationCard';

const statuses = ['all', 'pending', 'approved', 'rejected', 'withdrawn'];
const EMPTY_CLAIMS = [];

export default function StaffClaimsPage() {
  const loadClaims = useCallback(() => claimService.list(), []);
  const { data, loading, error, reload } = useApiResource(loadClaims);
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [decision, setDecision] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const claims = data ?? EMPTY_CLAIMS;
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return claims.filter((claim) => (status === 'all' || claim.status === status) &&
      (!term || [claim.item?.title, claim.item?.location, claim.claimant?.name, claim.description].some((value) => value?.toLowerCase().includes(term))));
  }, [claims, search, status]);

  const verify = async () => {
    if (!decision) return;
    setVerifying(true);
    try {
      await claimService.verify(decision.claim._id, decision.status);
      toast.success(decision.status === 'approved' ? 'Claim approved. Other pending claims were rejected by the backend.' : 'Claim rejected.');
      setDecision(null);
      await reload();
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
      setDecision(null);
      await reload();
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="page-stack">
      <PageHeader eyebrow="STAFF REVIEW" title="Claim verification" description="Review ownership details and record a staff decision. The backend enforces item eligibility and approval rules." />
      <div className="claim-queue-summary"><span><strong>{claims.filter((claim) => claim.status === 'pending').length}</strong> pending review</span><span>Staff-visible claims: {claims.length}</span></div>
      <div className="filters-bar">
        <label className="search-field"><Search size={18} /><span className="sr-only">Search claims</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search item, claimant, location, or details" /></label>
        <div className="status-filter status-filter--compact">{statuses.map((entry) => <button type="button" className={`filter-chip${status === entry ? ' filter-chip--active' : ''}`} key={entry} onClick={() => setStatus(entry)}>{entry === 'all' ? 'All' : entry}</button>)}</div>
      </div>
      {loading ? <LoadingState label="Loading staff-visible claims..." /> : error ? <ErrorState message={error} onRetry={reload} /> : visible.length ? <div className="verification-list">{visible.map((claim) => <ClaimVerificationCard key={claim._id} claim={claim} disabled={verifying} onVerify={(target, nextStatus) => setDecision({ claim: target, status: nextStatus })} />)}</div> : <EmptyState title={claims.length ? 'No matching claims' : 'No claims to review'} description={claims.length ? 'Try another status or search term.' : 'The staff claims endpoint returned no records.'} />}
      {decision && <ConfirmDialog title={decision.status === 'approved' ? 'Approve this ownership claim?' : 'Reject this ownership claim?'} description={decision.status === 'approved' ? 'The backend will mark this item claimed and reject other pending claims for it.' : 'This claim will be marked rejected. This action cannot be undone.'} confirmLabel={decision.status === 'approved' ? 'Approve claim' : 'Reject claim'} destructive={decision.status === 'rejected'} busy={verifying} onCancel={() => setDecision(null)} onConfirm={verify} />}
    </div>
  );
}
