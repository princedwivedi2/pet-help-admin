export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusVariant(status) {
  const map = {
    pending: 'warning',
    acknowledged: 'info',
    in_progress: 'danger',
    completed: 'success',
    cancelled: 'default',
    approved: 'success',
    rejected: 'danger',
    suspended: 'danger',
    confirmed: 'info',
    accepted: 'info',
    no_show: 'default',
    published: 'success',
    draft: 'default',
    // expanded SOS
    sos_pending: 'warning',
    sos_accepted: 'info',
    vet_on_the_way: 'info',
    arrived: 'info',
    treatment_in_progress: 'danger',
    sos_completed: 'success',
    sos_cancelled: 'default',
    expired: 'default',
    no_vet_available: 'danger',
    // expanded appointment
    cancelled_by_user: 'default',
    cancelled_by_vet: 'default',
    // payment
    created: 'default',
    authorized: 'info',
    captured: 'success',
    failed: 'danger',
    refunded: 'warning',
    partially_refunded: 'warning',
    // flagged
    flagged: 'danger',
    resolved: 'success',
  };
  return map[status] || 'default';
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
}

export function truncate(str, len = 50) {
  if (!str || str.length <= len) return str || '';
  return str.slice(0, len) + '...';
}
