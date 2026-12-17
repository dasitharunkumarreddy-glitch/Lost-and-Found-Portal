import { useCallback, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { itemService } from '../../services/itemService';
import { getApiErrorMessages } from '../../services/errors';
import { useAuth } from '../../hooks/useAuth';
import useApiResource from '../../hooks/useApiResource';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ItemForm from '../../components/items/ItemForm';

function reporterId(item) {
  return typeof item.reportedBy === 'string' ? item.reportedBy : item.reportedBy?._id;
}

export default function ItemFormPage({ edit = false }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const loadItem = useCallback(() => edit ? itemService.get(id) : Promise.resolve(null), [edit, id]);
  const { data: item, loading, error, reload } = useApiResource(loadItem);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const type = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const submit = async (values) => {
    setSubmitting(true);
    setErrors([]);
    try {
      if (edit) {
        await itemService.update(id, values);
        toast.success('Your report has been updated.');
        navigate(`/items/${id}`);
      } else {
        const response = await itemService.create(values);
        toast.success('Your report is now in the active listings.');
        navigate(`/items/${response.item._id}`);
      }
    } catch (requestError) {
      setErrors(getApiErrorMessages(requestError));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label={edit ? 'Loading report...' : 'Preparing your report...'} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (edit && reporterId(item) !== user.id && user.role !== 'staff') {
    return <EmptyState title="You can’t edit this report" description="Only the person who submitted it or campus staff can make changes." action={<Link className="button button--secondary button--small" to="/items">Back to items</Link>} />;
  }

  return (
    <div className="page-stack page-stack--narrow">
      <Link className="back-link" to={edit ? `/items/${id}` : '/items'}><ArrowLeft size={16} /> {edit ? 'Back to report' : 'Back to items'}</Link>
      <PageHeader eyebrow={edit ? 'UPDATE YOUR REPORT' : 'HELP YOUR COMMUNITY'} title={edit ? 'Edit report' : type === 'found' ? 'Report a found item' : 'Report a lost item'} description={edit ? 'Keep the details accurate so the community can help.' : 'A few useful details help someone recognize what you lost or found.'} />
      <ItemForm key={edit ? item._id : type} edit={edit} initialValues={edit ? item : { type }} onSubmit={submit} submitting={submitting} errors={errors} />
      <p className="form-footnote">Reports are active for up to 30 days unless the item is claimed. Items are archived automatically by the portal.</p>
    </div>
  );
}
