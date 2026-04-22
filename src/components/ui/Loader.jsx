import styles from './Loader.module.css';

export const Spinner = ({ size = 32, className = '' }) => (
  <div
    className={`${styles.spinner} ${className}`}
    style={{ width: size, height: size }}
  />
);

export const PageLoader = () => (
  <div className={styles.pageLoader}>
    <Spinner size={40} />
    <p className={styles.loadingText}>Loading...</p>
  </div>
);

export const SkeletonLine = ({ width = '100%', height = '16px' }) => (
  <div className={styles.skeleton} style={{ width, height }} />
);

export const SkeletonCard = () => (
  <div className={styles.skeletonCard}>
    <SkeletonLine width="60%" height="20px" />
    <SkeletonLine width="100%" />
    <SkeletonLine width="80%" />
    <SkeletonLine width="40%" height="12px" />
  </div>
);

const Loader = { Spinner, PageLoader, SkeletonLine, SkeletonCard };
export default Loader;
