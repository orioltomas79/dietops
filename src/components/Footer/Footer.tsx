import { LeafIcon } from '../icons/icons';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <LeafIcon size={20} className={styles.icon} />
      <span>Come bien, vive mejor.</span>
    </footer>
  );
}
