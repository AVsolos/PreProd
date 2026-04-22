import styles from './Badge.module.css';

const Badge = ({ children, variant = 'default', size = 'sm', dot = false }) => {
  const classNames = [
    styles.badge,
    styles[variant],
    styles[size],
  ].filter(Boolean).join(' ');

  return (
    <span className={classNames}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
};

export default Badge;
