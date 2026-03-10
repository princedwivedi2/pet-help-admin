import { useState, useEffect } from 'react';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Badge from '../../components/common/Badge/Badge';
import Loader from '../../components/common/Loader/Loader';
import metricsService from '../../services/metricsService';
import { formatDate, statusVariant, capitalize } from '../../utils/helpers';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [metricsRes, chartRes, activityRes] = await Promise.all([
          metricsService.getMetrics(),
          metricsService.getTimeSeries({ metric: 'registrations', period: 'daily', limit: 7 }),
          metricsService.getRecentActivity({ limit: 10 }),
        ]);

        setStats(metricsRes.data?.metrics || metricsRes.metrics || null);

        // Map time-series data for chart
        const rawChart = chartRes.data?.data || chartRes.data || [];
        setChartData(
          rawChart.map((item) => ({
            label: item.date ? item.date.slice(-5) : item.label,
            value: item.count ?? item.value ?? 0,
          }))
        );

        // Map recent activity
        const rawActivity = activityRes.data?.activities || activityRes.activities || [];
        setRecentActivity(
          rawActivity.map((item, idx) => ({
            id: idx + 1,
            action: item.action,
            actor: item.actor,
            time: item.time,
            type: item.type,
          }))
        );
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load dashboard data');
        // fallback
        setStats({
          total_users: 0,
          pending_vet_approvals: 0,
          total_pets: 0,
          active_sos: 0,
          total_appointments: 0,
          approved_vets: 0,
          total_blog_posts: 0,
          published_blog_posts: 0,
          total_community_posts: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <Loader fullPage />;

  const maxValue = chartData.length ? Math.max(...chartData.map((d) => d.value), 1) : 1;

  const activityColumns = [
    { key: 'action', label: 'Event' },
    { key: 'actor', label: 'User' },
    {
      key: 'type',
      label: 'Type',
      render: (val) => <Badge variant={val}>{capitalize(val)}</Badge>,
    },
    { key: 'time', label: 'Time' },
  ];

  return (
    <div className={styles.page}>
      {error && <div className={styles.error || 'error'}>{error}</div>}
      <div className={styles.statsGrid}>
        <Card
          title="Total Users"
          value={stats?.total_users?.toLocaleString() ?? '—'}
          subtitle={`${stats?.new_users_this_week ?? 0} new this week`}
        />
        <Card
          title="Approved Vets"
          value={stats?.approved_vets?.toLocaleString() ?? '—'}
          subtitle={`${stats?.pending_vet_approvals ?? 0} pending approval`}
        />
        <Card
          title="Total Pets"
          value={stats?.total_pets?.toLocaleString() ?? '—'}
          subtitle="Registered pets"
        />
        <Card
          title="Active SOS"
          value={stats?.active_sos?.toLocaleString() ?? '—'}
          subtitle={`${stats?.total_sos ?? 0} total`}
        />
        <Card
          title="Appointments"
          value={stats?.total_appointments?.toLocaleString() ?? '—'}
          subtitle={`${stats?.appointments_today ?? 0} today`}
        />
        <Card
          title="Platform Revenue"
          value={`Rs ${Number(stats?.platform_revenue || 0).toLocaleString('en-IN')}`}
          subtitle={`Gross Rs ${Number(stats?.gross_revenue || 0).toLocaleString('en-IN')}`}
        />
      </div>

      <div className={styles.chartsRow}>
        <Card title="Weekly Registrations" className={styles.chartCard}>
          <div className={styles.chart}>
            {chartData.length > 0 ? (
              chartData.map((item) => (
                <div key={item.label} className={styles.chartCol}>
                  <div className={styles.barWrap}>
                    <div
                      className={styles.bar}
                      style={{ height: `${(item.value / maxValue) * 100}%` }}
                    />
                  </div>
                  <span className={styles.chartLabel}>{item.label}</span>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>No data available</p>
            )}
          </div>
        </Card>

        <Card title="Recent Activity" className={styles.activityCard} noPadding>
          {recentActivity.length > 0 ? (
            <Table columns={activityColumns} data={recentActivity} />
          ) : (
            <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>No recent activity</p>
          )}
        </Card>
      </div>
    </div>
  );
}
