export default function StatusBadge({ status }) {
  const map = {
    Pending:   'badge-pending',
    Approved:  'badge-approved',
    Rejected:  'badge-rejected',
    Cancelled: 'badge-cancelled',
    Unread:    'badge-pending',
    Read:      'badge-approved',
  };
  return (
    <span className={`badge ${map[status] || 'badge-pending'}`}>
      {status}
    </span>
  );
}
