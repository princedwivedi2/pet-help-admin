import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Pagination from '../../components/common/Pagination/Pagination';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import ConfirmDialog from '../../components/common/ConfirmDialog/ConfirmDialog';
import communityService from '../../services/communityService';
import { statusVariant, capitalize, formatDate, truncate } from '../../utils/helpers';
import styles from './Reports.module.css';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReports = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const params = { page, per_page: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await communityService.getReports(params);
      setReports(res.data?.reports || []);
      setPagination(res.data?.pagination || { current_page: 1, last_page: 1 });
    } catch (err) {
      setReports([]);
      setError(err?.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReports(1);
  }, [fetchReports]);

  const handleAction = async (reportUuid, action) => {
    try {
      setActionLoading(true);
      const status = action === 'remove_content' ? 'reviewed' : 'dismissed';
      await communityService.reviewReport(reportUuid, { status });
      setSelected(null);
      fetchReports(pagination.current_page);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to process report action');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '60px',
      render: (val) => `#${val}`,
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (val) => truncate(val, 60),
    },
    {
      key: 'reportable_type',
      label: 'Type',
      render: (val) => {
        const short = val?.split('\\').pop() || '—';
        return <Badge variant="default" size="sm">{short}</Badge>;
      },
    },
    {
      key: 'user',
      label: 'Reporter',
      render: (val) => val?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge
          variant={
            val === 'resolved' ? 'success' : val === 'dismissed' ? 'default' : 'warning'
          }
        >
          {capitalize(val || 'pending')}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Filed',
      render: (val) => formatDate(val),
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      render: (_, row) => (
        <Button variant="ghost" size="sm" onClick={() => setSelected(row)}>
          Review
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
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      <Card noPadding>
        <Table columns={columns} data={reports} loading={loading} keyField="id" />
        <Pagination
          currentPage={pagination.current_page}
          totalPages={pagination.last_page}
          onPageChange={(p) => fetchReports(p)}
        />
      </Card>

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={`Report #${selected?.id || ''}`}
        footer={
          selected && selected.status === 'pending' ? (
            <div className={styles.modalActions}>
              <Button
                variant="danger"
                size="sm"
                loading={actionLoading}
                onClick={() => handleAction(selected.uuid, 'remove_content')}
              >
                Remove Content
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={actionLoading}
                onClick={() => handleAction(selected.uuid, 'dismiss')}
              >
                Dismiss
              </Button>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className={styles.detail}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Reporter</span>
              <span>{selected.user?.name || '—'}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Reason</span>
              <span>{selected.reason}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Type</span>
              <span>{selected.reportable_type?.split('\\').pop()}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status</span>
              <Badge
                variant={
                  selected.status === 'resolved'
                    ? 'success'
                    : selected.status === 'dismissed'
                    ? 'default'
                    : 'warning'
                }
              >
                {capitalize(selected.status)}
              </Badge>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Filed</span>
              <span>{formatDate(selected.created_at)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
