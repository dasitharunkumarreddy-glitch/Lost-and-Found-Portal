import { Check, MapPin, UserRound, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';

export default function ClaimVerificationCard({ claim, onVerify, disabled, showActions = true }) {
  return (
    <article className="verification-card">
      <div className="verification-card__top">
        <div><p className="item-card__category">Claim for</p><h3>{claim.item?.title || 'Item details unavailable'}</h3></div>
        <StatusBadge status={claim.status} />
      </div>
      <p className="verification-card__description">{claim.description}</p>
      <div className="verification-card__meta">
        <span><UserRound size={15} />{claim.claimant?.name || 'Claimant'}</span>
        <span><MapPin size={15} />{claim.item?.location || 'Location unavailable'}</span>
      </div>
      <div className="verification-card__actions">
        <Link className="text-link" to={`/claims/${claim._id}`}>Review details</Link>
        {showActions && claim.status === 'pending' && (
          <div className="button-group">
            <button className="button button--danger-outline button--small" type="button" disabled={disabled} onClick={() => onVerify(claim, 'rejected')}><X size={15} /> Reject</button>
            <button className="button button--success button--small" type="button" disabled={disabled} onClick={() => onVerify(claim, 'approved')}><Check size={15} /> Approve</button>
          </div>
        )}
      </div>
    </article>
  );
}
