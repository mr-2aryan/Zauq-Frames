import { useNavigation } from 'react-router';
import styles from './NavProgress.module.css';

/** A thin line across the top while the next page is loading, so a tap never seems ignored. */
export function NavProgress() {
  const { state } = useNavigation();
  return state === 'idle' ? null : <div className={styles.bar} role="progressbar" aria-label="Loading page" />;
}
