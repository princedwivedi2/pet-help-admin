export const ROLES = [
  { value: 'user', label: 'User' },
  { value: 'vet', label: 'Vet' },
  { value: 'admin', label: 'Admin' },
];

export const VET_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
];

export const SOS_STATUSES = [
  { value: 'sos_pending', label: 'Pending' },
  { value: 'sos_accepted', label: 'Accepted' },
  { value: 'vet_on_the_way', label: 'Vet On The Way' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'treatment_in_progress', label: 'Treatment In Progress' },
  { value: 'sos_completed', label: 'Completed' },
  { value: 'sos_cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
  { value: 'no_vet_available', label: 'No Vet Available' },
  // legacy
  { value: 'pending', label: 'Pending (Legacy)' },
  { value: 'acknowledged', label: 'Acknowledged (Legacy)' },
  { value: 'in_progress', label: 'In Progress (Legacy)' },
  { value: 'completed', label: 'Completed (Legacy)' },
  { value: 'cancelled', label: 'Cancelled (Legacy)' },
];

export const APPOINTMENT_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'cancelled_by_user', label: 'Cancelled by User' },
  { value: 'cancelled_by_vet', label: 'Cancelled by Vet' },
  { value: 'no_show', label: 'No Show' },
];

export const APPOINTMENT_TYPES = [
  { value: 'in_clinic', label: 'In Clinic' },
  { value: 'home_visit', label: 'Home Visit' },
  { value: 'online', label: 'Online' },
];

export const PAYMENT_STATUSES = [
  { value: 'created', label: 'Created' },
  { value: 'pending', label: 'Pending' },
  { value: 'authorized', label: 'Authorized' },
  { value: 'captured', label: 'Captured' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'partially_refunded', label: 'Partially Refunded' },
];
