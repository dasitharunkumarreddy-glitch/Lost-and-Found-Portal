const labels = {
  active: 'Active',
  archived: 'Archived',
  claimed: 'Claimed',
  deleted: 'Deleted',
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  lost: 'Lost',
  found: 'Found',
};

export default function StatusBadge({ status, kind = 'status' }) {
  if (!status) return null;
  return <span className={`badge badge--${kind}-${status}`}>{labels[status] || status}</span>;
}
