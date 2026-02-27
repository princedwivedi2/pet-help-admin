import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Pagination from '../../components/common/Pagination/Pagination';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import sosService from '../../services/sosService';
import { SOS_STATUSES } from '../../utils/constants';
import { statusVariant, capitalize, formatDateTime } from '../../utils/helpers';
import styles from './SosRequests.module.css';

export default function SosRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [selected, setSelected] = useState(null);

  const fetchRequests = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await sosService.getAll(params);
      setRequests(res.data?.sos_requests || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setRequests([]);
      setError(err?.response?.data?.message || 'Failed to load SOS requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchRequests(1), 300);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const priorityVariant = (level) => {
    const map = { critical: 'danger', high: 'warning', medium: 'info', low: 'default' };
    return map[level] || 'default';
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '60px',
      render: (val) => `#${val}`,
    },
    {
      key: 'user',
      label: 'User',
      render: (_, row) => row.user?.name || '—',
    },
    {
      key: 'emergency_type',
      label: 'Emergency',
      render: (val) => val || '—',
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (val) =>
        val ? (
          <Badge variant={priorityVariant(val)} size="sm">
            {capitalize(val)}
          </Badge>
        ) : (
          '—'
        ),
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
      key: 'created_at',
      label: 'Created',
      render: (val) => formatDateTime(val),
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
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search SOS requests..."
        />
        <select
          className={styles.select}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {SOS_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <Card noPadding>
        <Table columns={columns} data={requests} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchRequests(p)}
        />
      </Card>

      {/* Detail modal */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={`SOS Request #${selected?.id || ''}`}
        size="md"
      >
        {selected && (
          <div className={styles.detail}>
            <div className={styles.detailGrid}>
              <DetailRow label="User" value={selected.user?.name} />
              <DetailRow label="Email" value={selected.user?.email} />
              <DetailRow label="Emergency" value={selected.emergency_type} />
              <DetailRow
                label="Status"
                value={
                  <Badge variant={statusVariant(selected.status)}>
                    {capitalize(selected.status)}
                  </Badge>
                }
              />
              <DetailRow
                label="Priority"
                value={
                  selected.priority ? (
                    <Badge variant={priorityVariant(selected.priority)} size="sm">
                      {capitalize(selected.priority)}
                    </Badge>
                  ) : (
                    '—'
                  )
                }
              />
              <DetailRow label="Created" value={formatDateTime(selected.created_at)} />
              {selected.latitude && selected.longitude && (
                <DetailRow
                  label="Location"
                  value={`${selected.latitude}, ${selected.longitude}`}
                />
              )}
            </div>
            {selected.description && (
              <div className={styles.descriptionBlock}>
                <span className={styles.descLabel}>Description</span>
                <p className={styles.descText}>{selected.description}</p>
              </div>
            )}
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
