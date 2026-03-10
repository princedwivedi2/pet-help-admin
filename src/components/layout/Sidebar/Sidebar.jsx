import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import Icon from '../../common/Icon/Icon';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/users', label: 'Users', icon: 'users' },
  { path: '/vets', label: 'Vets', icon: 'vets' },
  { path: '/pets', label: 'Pets', icon: 'pets' },
  { path: '/sos', label: 'SOS Requests', icon: 'sos' },
  { path: '/appointments', label: 'Appointments', icon: 'appointments' },
  { path: '/payments', label: 'Payments', icon: 'payments' },
  { path: '/reviews-flagged', label: 'Flagged Reviews', icon: 'reviews' },
  { path: '/audit-logs', label: 'Audit Logs', icon: 'audit' },
  { path: '/ad-banners', label: 'Ad Banners', icon: 'banners' },
  { path: '/subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
  { path: '/blog', label: 'Blog', icon: 'blog' },
  { path: '/community', label: 'Community', icon: 'community' },
  { path: '/guides', label: 'Emergency Guides', icon: 'guides' },
  { path: '/reports', label: 'Reports / Flags', icon: 'reports' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoMark}>P</span>
        <span className={styles.logoText}>PS</span>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>
              <Icon name={item.icon} />
            </span>
            <span className={styles.navLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <span className={styles.navIcon}>
            <Icon name="logout" />
          </span>
          <span className={styles.navLabel}>Log out</span>
        </button>
      </div>
    </aside>
  );
}
