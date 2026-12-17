import { useCallback, useState } from 'react';
import { ArrowLeft, CalendarDays, Edit3, MapPin, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { claimService } from '../../services/claimService';
import { getApiErrorMessage, getApiErrorMessages } from '../../services/errors';
import { useAuth } from '../../hooks/useAuth';
import useApiResource from '../../hooks/useApiResource';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ClaimForm from '../../components/claims/ClaimForm';

function claimantId(claim) {
  return typeof claim.claimant === 'string' ? claim.claimant : claim.claimant?._id;
}

export default function ClaimDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const loadClaim = useCallback(() => claimService.get(id), [id]);
  const { data: claim, loading, error, reload } = useApiResource(loadClaim);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const isOwner = claim ? claimantId(claim) === user.id : false;
  const canEdit = claim?.status === 'pending' && isOwner;

  const update = async (description) => {
    setSubmitting(true);
    setErrors([]);
    try {
      await claimService.update(id, description);
      toast.success('Your claim details have been updated.');
      setEditing(false);
      await reload();
    } catch (requestError) {
      setErrors(getApiErrorMessages(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const withdraw = async () => {
    setSubmitting(true);
    try {
      await claimService.withdraw(id);
      toast.success('Your pending claim has been withdrawn.');
      await reload();
      setConfirmWithdraw(false);
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
      setConfirmWithdraw(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading claim details..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const date = claim.createdAt ? new Date(claim.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Date unavailable';

  return (
    <div className="page-stack page-stack--narrow">
      <Link className="back-link" to={user.role === 'staff' ? '/staff/claims' : '/claims'}><ArrowLeft size={16} /> Back to claims</Link>
      <PageHeader eyebrow="CLAIM DETAILS" title={claim.item?.title || 'Ownership claim'} description="Review the claim information and its current status." action={<StatusBadge status={claim.status} />} />
      {editing ? <ClaimForm initialDescription={claim.description} submitLabel="Save claim changes" onSubmit={update} submitting={submitting} errors={errors} /> : (
        <article className="claim-detail-card">
          <div className="claim-detail-card__section"><p className="eyebrow">YOUR OWNERSHIP DESCRIPTION</p><p className="claim-detail-card__description">{claim.description}</p></div>
          <div className="detail-facts"><div><CalendarDays size={17} /><span><small>Submitted</small><strong>{date}</strong></span></div><div><MapPin size={17} /><span><small>Item location</small><strong>{claim.item?.location || 'Location unavailable'}</strong></span></div><div><UserRound size={17} /><span><small>Claimant</small><strong>{claim.claimant?.name || 'You'}</strong></span></div></div>
          {claim.verifiedAt && <div className="verification-note"><ShieldCheck size={18} /><span><strong>{claim.status === 'approved' ? 'Claim approved' : 'Claim reviewed'}</strong><small>{new Date(claim.verifiedAt).toLocaleDateString()}</small></span>{claim.verifiedBy?.name && <small>by {claim.verifiedBy.name}</small>}</div>}
          {claim.status === 'pending' && <p className="form-hint">Only campus staff can approve or reject claims. You can update or withdraw your pending claim.</p>}
          {canEdit && <div className="claim-detail-card__actions"><button className="button button--secondary" type="button" onClick={() => setEditing(true)}><Edit3 size={16} /> Edit description</button><button className="button button--danger-outline" type="button" onClick={() => setConfirmWithdraw(true)}><Trash2 size={16} /> Withdraw claim</button></div>}
        </article>
      )}
      {confirmWithdraw && <ConfirmDialog title="Withdraw this claim?" description="The claim will be marked withdrawn and can no longer be edited or reviewed." confirmLabel="Withdraw claim" destructive busy={submitting} onCancel={() => setConfirmWithdraw(false)} onConfirm={withdraw} />}
    </div>
  );
}
