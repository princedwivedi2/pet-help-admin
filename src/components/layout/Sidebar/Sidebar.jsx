import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Icon from '../../common/Icon/Icon';
import styles from './Sidebar.module.css';

const NAV_GROUPS = [
  {
    id: 'overview',
    items: [
      { path: '/dashboard', label: 'Command Center', icon: 'command' },
    ],
  },
  {
    id: 'people',
    label: 'People & Practices',
    items: [
      { path: '/users', label: 'Users', icon: 'users' },
      { path: '/vets', label: 'Vet Pipeline', icon: 'stethoscope' },
      { path: '/pets', label: 'Pets', icon: 'pets' },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { path: '/sos', label: 'SOS Monitor', icon: 'sos' },
      { path: '/appointments', label: 'Appointments', icon: 'appointments' },
      { path: '/payments', label: 'Payments', icon: 'payments' },
      { path: '/subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
    ],
  },
  {
    id: 'content',
    label: 'Content & Moderation',
    items: [
      { path: '/reviews-flagged', label: 'Flagged Reviews', icon: 'moderation' },
      { path: '/reports', label: 'Reports', icon: 'flag' },
      { path: '/blog', label: 'Blog', icon: 'blog' },
      { path: '/community', label: 'Community', icon: 'community' },
      { path: '/guides', label: 'Emergency Guides', icon: 'guides' },
      { path: '/ad-banners', label: 'Ad Banners', icon: 'banners' },
    ],
  },
  {
    id: 'config',
    label: 'Configuration',
    items: [
      { path: '/audit-logs', label: 'Audit Logs', icon: 'audit' },
      { path: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

function NavGroup({ group, collapsed, onToggle, onNavClick, location }) {
  // overview group has no header — always visible
  if (!group.label) {
    return (
      <div className={styles.navGroup}>
        {group.items.map((item) => (
          <NavItem key={item.path} item={item} onNavClick={onNavClick} />
        ))}
      </div>
    );
  }

  const isActive = group.items.some((item) => location.pathname === item.path);

  return (
    <div className={`${styles.navGroup} ${isActive ? styles.navGroupActive : ''}`}>
      <button
        className={styles.groupHeader}
        onClick={onToggle}
        aria-expanded={!collapsed}
      >
        <span className={styles.groupLabel}>{group.label}</span>
        <span className={`${styles.groupChevron} ${collapsed ? '' : styles.groupChevronOpen}`}>
          <Icon name="chevronRight" />
        </span>
      </button>
      {!collapsed && (
        <div className={styles.groupItems}>
          {group.items.map((item) => (
            <NavItem key={item.path} item={item} onNavClick={onNavClick} />
          ))}
        </div>
      )}
    </div>
  );
}

function NavItem({ item, onNavClick }) {
  return (
    <NavLink
      to={item.path}
      onClick={onNavClick}
      className={({ isActive }) =>
        `${styles.navItem} ${isActive ? styles.active : ''}`
      }
    >
      <span className={styles.navIcon}>
        <Icon name={item.icon} />
      </span>
      <span className={styles.navLabel}>{item.label}</span>
    </NavLink>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (window.innerWidth <= 1024) onClose?.();
  };

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
      <div className={styles.logo}>
        <div className={styles.logoMark}>
          <span>P</span>
        </div>
        <span className={styles.logoText}>PetSathi</span>
        <span className={styles.logoBadge}>Admin</span>
      </div>

      <nav className={styles.nav}>
        {NAV_GROUPS.map((group) => (
          <NavGroup
            key={group.id}
            group={group}
            collapsed={!!collapsedGroups[group.id]}
            onToggle={() => toggleGroup(group.id)}
            onNavClick={handleNavClick}
            location={location}
          />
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
