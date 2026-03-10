import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Pagination from '../../components/common/Pagination/Pagination';
import Loader from '../../components/common/Loader/Loader';
import auditLogService from '../../services/auditLogService';
import { capitalize, formatDateTime } from '../../utils/helpers';
import styles from './AuditLogs.module.css';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });

  const fetchLogs = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 30 };
      if (typeFilter) params.auditable_type = typeFilter;
      const res = await auditLogService.getAll(params);
      const d = res?.data || res;
      setLogs(d?.audit_logs?.data || d?.audit_logs || d?.data || []);
      setPagination(d?.pagination || d?.audit_logs?.pagination || { current_page: page, last_page: 1 });
    } catch (err) {
      setLogs([]);
      setError(err?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    fetchLogs(1);
  }, [fetchLogs]);

  const columns = [
    { key: 'id', label: '#' },
    { key: 'action', label: 'Action', render: (v) => capitalize(v || '') },
    {
      key: 'auditable_type',
      label: 'Entity',
      render: (v) => {
        if (!v) return '—';
        const parts = v.split('\\');
        return parts[parts.length - 1];
      },
    },
    { key: 'auditable_id', label: 'Entity ID', render: (v) => v || '—' },
    { key: 'user', label: 'Performed By', render: (_, row) => row.user?.name || row.performed_by || 'System' },
    {
      key: 'old_values',
      label: 'From → To',
      render: (_, row) => {
        const from = row.old_values?.status || '—';
        const to = row.new_values?.status || '—';
        return `${from} → ${to}`;
      },
    },
    { key: 'created_at', label: 'Time', render: (v) => formatDateTime(v) },
  ];

  if (loading && logs.length === 0) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}
      <Card title="Audit Logs">
        <div className={styles.toolbar}>
          <select
            className={styles.select}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="Appointment">Appointments</option>
            <option value="SosRequest">SOS Requests</option>
            <option value="Payment">Payments</option>
            <option value="Review">Reviews</option>
          </select>
        </div>
        <Table columns={columns} data={logs} loading={loading} emptyMessage="No audit logs found" />
        <Pagination
          current={pagination.current_page}
          total={pagination.last_page}
          onChange={(p) => fetchLogs(p)}
        />
      </Card>
    </div>
  );
}
