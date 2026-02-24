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
    no_show: 'default',
    published: 'success',
    draft: 'default',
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
