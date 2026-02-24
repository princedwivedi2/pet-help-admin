import styles from './EmptyState.module.css';

export default function EmptyState({ title, message, action }) {
  return (
    <div className={styles.wrapper}>
      <svg
        className={styles.icon}
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7" />
        <path d="M2 17a2 2 0 002 2h16a2 2 0 002-2v-4H2v4z" />
        <line x1="12" y1="11" x2="12" y2="11.01" />
      </svg>
      <h4 className={styles.title}>{title}</h4>
      {message && <p className={styles.message}>{message}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
