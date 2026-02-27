import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Pagination from '../../components/common/Pagination/Pagination';
import appointmentService from '../../services/appointmentService';
import { APPOINTMENT_STATUSES } from '../../utils/constants';
import { statusVariant, capitalize, formatDateTime, formatDate } from '../../utils/helpers';
import styles from './Appointments.module.css';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppointments = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await appointmentService.getAll(params);
      setAppointments(res.data?.appointments || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setAppointments([]);
      setError(err?.response?.data?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchAppointments(1);
  }, [fetchAppointments]);

  const handleStatusUpdate = async (appointment, newStatus) => {
    try {
      setActionLoading(true);
      await appointmentService.updateStatus(appointment.uuid, { status: newStatus });
      fetchAppointments(pagination.current_page);
      setSelected(null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update appointment status');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'uuid',
      label: 'ID',
      width: '100px',
      render: (val) => val?.substring(0, 8) + '...',
    },
    {
      key: 'user',
      label: 'Pet Owner',
      render: (_, row) => row.user?.name || '—',
    },
    {
      key: 'vet',
      label: 'Vet',
      render: (_, row) => row.vet_profile?.vet_name || row.vet_profile?.user?.name || '—',
    },
    {
      key: 'scheduled_at',
      label: 'Date',
      render: (val) => formatDate(val),
    },
    {
      key: 'scheduled_at',
      label: 'Time',
      render: (val) => {
        if (!val) return '—';
        const d = new Date(val);
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge variant={statusVariant(val)}>
          {capitalize(val || 'unknown')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      render: (_, row) => (
        <Button variant="ghost" size="sm" onClick={() => setSelected(row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <div className={styles.toolbar}>
        <select
          className={styles.select}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <Card noPadding>
        <Table
          columns={columns}
          data={appointments}
          loading={loading}
          keyField="uuid"
        />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchAppointments(p)}
        />
      </Card>

      {/* Detail modal */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Appointment Details"
        footer={
          selected && (
            <div className={styles.modalActions}>
              {selected.status === 'pending' && (
                <>
                  <Button
                    variant="success"
                    size="sm"
                    loading={actionLoading}
                    onClick={() => handleStatusUpdate(selected, 'confirmed')}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={actionLoading}
                    onClick={() => handleStatusUpdate(selected, 'cancelled')}
                  >
                    Cancel
                  </Button>
                </>
              )}
              {selected.status === 'confirmed' && (
                <Button
                  variant="success"
                  size="sm"
                  loading={actionLoading}
                  onClick={() => handleStatusUpdate(selected, 'completed')}
                >
                  Mark Complete
                </Button>
              )}
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className={styles.detail}>
            <DetailRow label="ID" value={selected.uuid} />
            <DetailRow label="Pet Owner" value={selected.user?.name} />
            <DetailRow label="Vet" value={selected.vet_profile?.vet_name} />
            <DetailRow label="Date" value={formatDate(selected.scheduled_at)} />
            <DetailRow label="Time" value={selected.scheduled_at ? new Date(selected.scheduled_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'} />
            <DetailRow
              label="Status"
              value={
                <Badge variant={statusVariant(selected.status)}>
                  {capitalize(selected.status)}
                </Badge>
              }
            />
            <DetailRow label="Reason" value={selected.reason} />
            <DetailRow label="Created" value={formatDateTime(selected.created_at)} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value || '—'}</span>
    </div>
  );
}
