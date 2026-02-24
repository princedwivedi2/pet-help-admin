import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import styles from './Navbar.module.css';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/users': 'Users',
  '/vets': 'Vets',
  '/pets': 'Pets',
  '/sos': 'SOS Requests',
  '/appointments': 'Appointments',
  '/blog': 'Blog',
  '/community': 'Community',
  '/reports': 'Reports / Flags',
  '/settings': 'Settings',
};

export default function Navbar() {
  const location = useLocation();
  const { user } = useAuth();

  const title = PAGE_TITLES[location.pathname] || 'Dashboard';

  return (
    <header className={styles.navbar}>
      <h1 className={styles.title}>{title}</h1>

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
