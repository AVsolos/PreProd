import { Link } from 'react-router-dom';
import { Film, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';
import styles from './NotFound.module.css';

const NotFound = () => {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <Film size={64} className={styles.icon} />
        <h1 className={styles.code}>404</h1>
        <h2 className={styles.title}>Scene Not Found</h2>
        <p className={styles.description}>
          Looks like this shot wasn't in the script. Let's get you back on set.
        </p>
        <Link to="/">
          <Button icon={ArrowLeft} size="lg">
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
