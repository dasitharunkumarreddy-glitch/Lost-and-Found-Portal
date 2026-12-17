import { ArrowUpRight, CalendarDays, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';

export default function ClaimCard({ claim }) {
  const date = claim.createdAt ? new Date(claim.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date unavailable';
  return (
    <article className="claim-card">
      <div className="claim-card__head">
        <span className="item-card__category-icon"><Package size={20} /></span>
        <StatusBadge status={claim.status} />
      </div>
      <p className="item-card__category">Ownership claim</p>
      <h3>{claim.item?.title || 'Item details unavailable'}</h3>
      <p className="claim-card__description">{claim.description}</p>
      <div className="item-card__meta"><span><CalendarDays size={14} />Submitted {date}</span></div>
      <div className="claim-card__footer">
        <span className="muted">{claim.item?.location || 'Location unavailable'}</span>
        <Link className="text-link" to={`/claims/${claim._id}`}>Details <ArrowUpRight size={15} /></Link>
      </div>
    </article>
  );
}
