import { useCallback, useState } from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import { getApiErrorMessages } from '../../services/errors';
import { useAuth } from '../../hooks/useAuth';
import useApiResource from '../../hooks/useApiResource';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import ClaimForm from '../../components/claims/ClaimForm';

function reporterId(item) {
  return typeof item.reportedBy === 'string' ? item.reportedBy : item.reportedBy?._id;
}

export default function SubmitClaimPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const loadItem = useCallback(async () => {
    const [item, claims] = await Promise.all([itemService.get(id), claimService.list()]);
    return { item, claims };
  }, [id]);
  const { data, loading, error, reload } = useApiResource(loadItem);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);

  const submit = async (description) => {
    setSubmitting(true);
    setErrors([]);
    try {
      const { claim } = await claimService.create({ itemId: id, description });
      toast.success('Your claim was submitted for staff review.');
      navigate(`/claims/${claim._id}`);
    } catch (requestError) {
      setErrors(getApiErrorMessages(requestError));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Checking item eligibility..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { item, claims } = data;
  const myClaim = claims.find((claim) => (typeof claim.item === 'string' ? claim.item : claim.item?._id) === item._id);
  const canClaim = item.type === 'found' && item.status === 'active' && reporterId(item) !== user.id;

  if (!canClaim) return <EmptyState title="This item can’t be claimed" description="Claims are available only for active found items that you did not report. The backend determines whether the item is still eligible." action={<Link className="button button--secondary button--small" to={`/items/${item._id}`}>Return to item</Link>} />;
  if (myClaim) return <EmptyState title="You already submitted a claim" description="The backend allows one claim per person for each item." action={<Link className="button button--primary button--small" to={`/claims/${myClaim._id}`}>View your claim</Link>} />;

  return (
    <div className="page-stack page-stack--narrow">
      <Link className="back-link" to={`/items/${item._id}`}><ArrowLeft size={16} /> Back to item details</Link>
      <PageHeader eyebrow="OWNERSHIP CLAIM" title="Tell us why it’s yours" description="Campus staff review ownership claims before any item is marked claimed." />
      <section className="claim-item-summary"><span><strong>{item.title}</strong><small><MapPin size={14} />{item.location}</small></span><span className="badge badge--type-found">Found item</span></section>
      <ClaimForm onSubmit={submit} submitting={submitting} errors={errors} />
    </div>
  );
}
