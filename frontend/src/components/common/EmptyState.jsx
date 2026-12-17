import { SearchX } from 'lucide-react';

export default function EmptyState({ title, description, action }) {
  return (
    <section className="empty-state">
      <span className="empty-state__icon"><SearchX size={22} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}
