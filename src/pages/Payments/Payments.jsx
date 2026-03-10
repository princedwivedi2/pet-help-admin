import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Pagination from '../../components/common/Pagination/Pagination';
import Loader from '../../components/common/Loader/Loader';
import paymentService from '../../services/paymentService';
import { statusVariant, capitalize, formatDate } from '../../utils/helpers';
import styles from './Payments.module.css';

export default function Payments() {
  const [revenue, setRevenue] = useState(null);
  const [payments, setPayments] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });

  const fetchData = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const [revRes, payRes, payoutRes] = await Promise.allSettled([
        paymentService.getRevenue(),
        paymentService.getPayments({ page, per_page: 20, status: statusFilter || undefined }),
        paymentService.getPendingPayouts(),
      ]);

      if (revRes.status === 'fulfilled') {
        setRevenue(revRes.value?.data || revRes.value);
      }
      if (payRes.status === 'fulfilled') {
        const d = payRes.value?.data || payRes.value;
        setPayments(d?.payments?.data || d?.payments || []);
        setPagination(d?.pagination || d?.payments?.pagination || { current_page: page, last_page: 1 });
      }
      if (payoutRes.status === 'fulfilled') {
        const d = payoutRes.value?.data || payoutRes.value;
        setPayouts(d?.payouts || d?.pending_payouts || []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load payment data');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const columns = [
    { key: 'uuid', label: 'ID', render: (v) => v?.slice(0, 8) },
    { key: 'user', label: 'User', render: (_, row) => row.user?.name || row.payer_name || '—' },
    { key: 'amount', label: 'Amount', render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}` },
    { key: 'method', label: 'Method', render: (v) => capitalize(v || 'online') },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge variant={statusVariant(v)}>{capitalize(v)}</Badge>,
    },
    { key: 'created_at', label: 'Date', render: (v) => formatDate(v) },
  ];

  if (loading) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.statsGrid}>
        <Card
          title="Total Revenue"
          value={`₹${Number(revenue?.total_revenue || 0).toLocaleString('en-IN')}`}
          subtitle="All time"
        />
        <Card
          title="Platform Fees"
          value={`₹${Number(revenue?.total_platform_fee || revenue?.platform_fees || 0).toLocaleString('en-IN')}`}
          subtitle="Commission earned"
        />
        <Card
          title="Pending Payouts"
          value={payouts.length}
          subtitle="Vet settlements"
        />
        <Card
          title="This Month"
          value={`₹${Number(revenue?.this_month || 0).toLocaleString('en-IN')}`}
          subtitle="Current period"
        />
      </div>

      <Card title="All Payments">
        <div className={styles.toolbar}>
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="created">Created</option>
            <option value="pending">Pending</option>
            <option value="captured">Captured</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
        <Table columns={columns} data={payments} loading={loading} emptyMessage="No payments found" />
        <Pagination
          current={pagination.current_page}
          total={pagination.last_page}
          onChange={(p) => fetchData(p)}
        />
      </Card>
    </div>
  );
}
