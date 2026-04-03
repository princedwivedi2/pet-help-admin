import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon/Icon';
import Badge from '../../components/common/Badge/Badge';
import Skeleton from '../../components/common/Skeleton/Skeleton';
import Table from '../../components/common/Table/Table';
import metricsService from '../../services/metricsService';
import { capitalize } from '../../utils/helpers';
import styles from './Dashboard.module.css';

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export default function Dashboard() {
  const navigate = useNavigate();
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
          metricsService.getRecentActivity({ limit: 8 }),
        ]);

        setStats(metricsRes.data?.metrics || metricsRes.metrics || null);

        const rawChart = chartRes.data?.data || chartRes.data || [];
        setChartData(
          rawChart.map((item) => ({
            label: item.date ? item.date.slice(-5) : item.label,
            value: item.count ?? item.value ?? 0,
          }))
        );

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
        setStats({
          total_users: 0, pending_vet_approvals: 0, total_pets: 0,
          active_sos: 0, total_appointments: 0, approved_vets: 0,
          platform_revenue: 0, gross_revenue: 0,
          flagged_reviews: 0, pending_reports: 0, failed_payments: 0,
          new_users_this_week: 0, appointments_today: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return (
    <div style={{ padding: '24px 0', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', padding: 20, border: '1px solid var(--color-border-light)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <Skeleton variant="circle" width="42px" height="42px" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
              <Skeleton variant="line" width="55%" height="11px" />
              <Skeleton variant="line" width="40%" height="20px" />
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', padding: 20, border: '1px solid var(--color-border-light)' }}>
        <Skeleton variant="line" width="160px" height="16px" style={{ marginBottom: 16 }} />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: i < 5 ? '1px solid var(--color-border-light)' : 'none' }}>
            <Skeleton variant="circle" width="32px" height="32px" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Skeleton variant="line" width="60%" height="12px" />
              <Skeleton variant="line" width="30%" height="10px" />
            </div>
            <Skeleton variant="rect" width="55px" height="20px" style={{ borderRadius: 99 }} />
          </div>
        ))}
      </div>
    </div>
  );

  const pendingVets = stats?.pending_vet_approvals ?? 0;
  const flaggedReviews = stats?.flagged_reviews ?? 0;
  const pendingReports = stats?.pending_reports ?? 0;
  const activeSos = stats?.active_sos ?? 0;
  const failedPayments = stats?.failed_payments ?? 0;

  const actionCards = [
    {
      label: 'Pending Vet Approvals',
      count: pendingVets,
      icon: 'stethoscope',
      color: 'warning',
      path: '/vets',
    },
    {
      label: 'Flagged Reviews',
      count: flaggedReviews,
      icon: 'moderation',
      color: 'danger',
      path: '/reviews-flagged',
    },
    {
      label: 'Pending Reports',
      count: pendingReports,
      icon: 'flag',
      color: 'info',
      path: '/reports',
    },
  ];

  const monitorCards = [
    {
      label: 'Active SOS',
      count: activeSos,
      icon: 'sos',
      color: activeSos > 0 ? 'danger' : 'success',
      path: '/sos',
    },
    {
      label: 'Failed Payments',
      count: failedPayments,
      icon: 'payments',
      color: failedPayments > 0 ? 'warning' : 'success',
      path: '/payments',
    },
  ];

  const pulseMetrics = [
    { label: 'Total Users', value: stats?.total_users?.toLocaleString() ?? '—', icon: 'users' },
    { label: 'Approved Vets', value: stats?.approved_vets?.toLocaleString() ?? '—', icon: 'stethoscope' },
    { label: 'Total Pets', value: stats?.total_pets?.toLocaleString() ?? '—', icon: 'pets' },
    { label: 'Appointments', value: stats?.total_appointments?.toLocaleString() ?? '—', sub: `${stats?.appointments_today ?? 0} today`, icon: 'appointments' },
    { label: 'Revenue', value: `₹${Number(stats?.platform_revenue || 0).toLocaleString('en-IN')}`, sub: `Gross ₹${Number(stats?.gross_revenue || 0).toLocaleString('en-IN')}`, icon: 'payments' },
    { label: 'New This Week', value: stats?.new_users_this_week?.toLocaleString() ?? '—', icon: 'trendUp' },
  ];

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

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={styles.tooltip}>
          <p className={styles.tooltipLabel}>{label}</p>
          <p className={styles.tooltipValue}>{payload[0].value} registrations</p>
        </div>
      );
    }
    return null;
  };

  const colorMap = {
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
    info: 'var(--color-info)',
    success: 'var(--color-success)',
  };

  const bgMap = {
    warning: 'var(--color-warning-light)',
    danger: 'var(--color-danger-light)',
    info: 'var(--color-info-light)',
    success: 'var(--color-success-light)',
  };

  const summaryTiles = [
    { label: 'Total Users', value: stats?.total_users?.toLocaleString() ?? '—', gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)', icon: '👥' },
    { label: 'Approved Vets', value: stats?.approved_vets?.toLocaleString() ?? '—', gradient: 'linear-gradient(135deg, #0d9488, #34d399)', icon: '🩺' },
    { label: 'Appointments', value: stats?.total_appointments?.toLocaleString() ?? '—', gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)', icon: '📅' },
    { label: 'Revenue', value: `₹${Number(stats?.platform_revenue || 0).toLocaleString('en-IN')}`, gradient: 'linear-gradient(135deg, #f97316, #fb923c)', icon: '💰' },
  ];

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}

      {/* Summary Strip */}
      <motion.div className={styles.summaryStrip} initial="hidden" animate="visible" variants={stagger}>
        {summaryTiles.map((tile) => (
          <motion.div key={tile.label} className={styles.summaryTile} variants={fadeUp} style={{ background: tile.gradient }}>
            <span className={styles.summaryTileIcon}>{tile.icon}</span>
            <span className={styles.summaryTileValue}>{tile.value}</span>
            <span className={styles.summaryTileLabel}>{tile.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Section: Action Required */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Icon name="alertCircle" size={18} />
            Action Required
          </h2>
        </div>
        <motion.div className={styles.actionGrid} initial="hidden" animate="visible" variants={stagger}>
          {actionCards.map((card) => (
            <motion.button
              key={card.label}
              className={styles.actionCard}
              variants={fadeUp}
              onClick={() => navigate(card.path)}
              style={{ '--card-accent': colorMap[card.color], '--card-bg': bgMap[card.color] }}
            >
              <div className={styles.actionIcon}>
                <Icon name={card.icon} />
              </div>
              <div className={styles.actionBody}>
                <span className={styles.actionCount}>{card.count}</span>
                <span className={styles.actionLabel}>{card.label}</span>
              </div>
              <span className={styles.actionArrow}><Icon name="chevronRight" /></span>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Section: Monitor */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Icon name="activity" size={18} />
            Monitor
          </h2>
        </div>
        <motion.div className={styles.monitorGrid} initial="hidden" animate="visible" variants={stagger}>
          {monitorCards.map((card) => (
            <motion.button
              key={card.label}
              className={styles.monitorCard}
              variants={fadeUp}
              onClick={() => navigate(card.path)}
              style={{ '--card-accent': colorMap[card.color], '--card-bg': bgMap[card.color] }}
            >
              <div className={styles.monitorIcon}>
                <Icon name={card.icon} />
              </div>
              <div className={styles.monitorBody}>
                <span className={styles.monitorCount}>{card.count}</span>
                <span className={styles.monitorLabel}>{card.label}</span>
              </div>
              {card.count > 0 && <span className={styles.monitorPulse} />}
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Section: Today's Pulse */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Icon name="trendUp" size={18} />
            Today's Pulse
          </h2>
        </div>
        <motion.div className={styles.pulseGrid} initial="hidden" animate="visible" variants={stagger}>
          {pulseMetrics.map((m) => (
            <motion.div key={m.label} className={styles.pulseCard} variants={fadeUp}>
              <div className={styles.pulseIcon}><Icon name={m.icon} /></div>
              <span className={styles.pulseValue}>{m.value}</span>
              <span className={styles.pulseLabel}>{m.label}</span>
              {m.sub && <span className={styles.pulseSub}>{m.sub}</span>}
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Section: Charts & Activity */}
      <div className={styles.chartsRow}>
        <div className={styles.chartPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Weekly Registrations</h3>
          </div>
          <div className={styles.chart}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }} />
                  <Bar dataKey="value" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className={styles.noData}>No data available</p>
            )}
          </div>
        </div>

        <div className={styles.activityPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recent Activity</h3>
          </div>
          {recentActivity.length > 0 ? (
            <Table columns={activityColumns} data={recentActivity} />
          ) : (
            <p className={styles.noData}>No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}
