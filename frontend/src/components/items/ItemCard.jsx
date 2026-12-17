import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import getCategoryIcon from '../../utils/categoryIcon';

export default function ItemCard({ item, actions, detailsUnavailable = false }) {
  const categoryIcon = getCategoryIcon(item.category);
  const date = item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date unavailable';
  return (
    <article className="item-card">
      <div className="item-card__top">
        <span className="item-card__category-icon">{categoryIcon}</span>
        <div className="item-card__badges">
          <StatusBadge status={item.type} kind="type" />
          <StatusBadge status={item.status} />
        </div>
      </div>
      <div className="item-card__content">
        <p className="item-card__category">{item.category}</p>
        <h3><Link to={`/items/${item._id}`}>{item.title}</Link></h3>
        <p className="item-card__description">{item.description}</p>
        <div className="item-card__meta">
          <span><MapPin size={14} />{item.location}</span>
          <span><CalendarDays size={14} />{date}</span>
        </div>
      </div>
      <div className="item-card__footer">
        {actions || (detailsUnavailable
          ? <span className="muted item-card__archived-note">Archived record</span>
          : <Link className="text-link" to={`/items/${item._id}`}>View details <ArrowUpRight size={15} /></Link>)}
      </div>
    </article>
  );
}
