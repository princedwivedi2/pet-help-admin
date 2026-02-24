import styles from './Card.module.css';

export default function Card({
  children,
  title,
  value,
  subtitle,
  icon,
  className = '',
  noPadding = false,
}) {
  if (value !== undefined) {
    return (
      <div className={`${styles.statCard} ${className}`}>
        <div className={styles.statContent}>
          <span className={styles.statLabel}>{title}</span>
          <span className={styles.statValue}>{value}</span>
          {subtitle && <span className={styles.statSub}>{subtitle}</span>}
        </div>
        {icon && <div className={styles.statIcon}>{icon}</div>}
      </div>
    );
  }

  return (
    <div
      className={`${styles.card} ${noPadding ? styles.noPadding : ''} ${className}`}
    >
      {title && (
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>{title}</h3>
        </div>
      )}
      <div className={noPadding ? '' : styles.cardBody}>{children}</div>
    </div>
  );
}
