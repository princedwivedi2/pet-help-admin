import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import Icon from '../../common/Icon/Icon';
import styles from './Navbar.module.css';

const PAGE_META = {
  '/dashboard': { title: 'Command Center', group: null },
  '/users': { title: 'Users', group: 'People & Practices' },
  '/vets': { title: 'Vet Pipeline', group: 'People & Practices' },
  '/pets': { title: 'Pets', group: 'People & Practices' },
  '/sos': { title: 'SOS Monitor', group: 'Operations' },
  '/appointments': { title: 'Appointments', group: 'Operations' },
  '/payments': { title: 'Payments', group: 'Operations' },
  '/subscriptions': { title: 'Subscriptions', group: 'Operations' },
  '/reviews-flagged': { title: 'Flagged Reviews', group: 'Content & Moderation' },
  '/reports': { title: 'Reports', group: 'Content & Moderation' },
  '/blog': { title: 'Blog', group: 'Content & Moderation' },
  '/community': { title: 'Community', group: 'Content & Moderation' },
  '/guides': { title: 'Emergency Guides', group: 'Content & Moderation' },
  '/ad-banners': { title: 'Ad Banners', group: 'Content & Moderation' },
  '/audit-logs': { title: 'Audit Logs', group: 'Configuration' },
  '/settings': { title: 'Settings', group: 'Configuration' },
};

export default function Navbar({ onToggleSidebar }) {
  const location = useLocation();
  const { user } = useAuth();

  const meta = PAGE_META[location.pathname] || { title: 'Command Center', group: null };

  return (
    <header className={styles.navbar}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onToggleSidebar} aria-label="Toggle menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className={styles.breadcrumb}>
          {meta.group && (
            <>
              <span className={styles.breadcrumbGroup}>{meta.group}</span>
              <span className={styles.breadcrumbSep}>
                <Icon name="chevronRight" />
              </span>
            </>
          )}
          <h1 className={styles.title}>{meta.title}</h1>
        </div>
      </div>

      <div className={styles.actions}>
        <div className={styles.user}>
          <div className={styles.avatar}>
            {(user?.name || 'A').charAt(0).toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.name || 'Admin'}</span>
            <span className={styles.userRole}>{user?.role || 'Administrator'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
