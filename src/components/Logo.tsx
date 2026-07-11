import styles from './Logo.module.css';
import { Leaf } from 'lucide-react';

export default function Logo() {
  return (
    <div className={styles.logoContainer}>
      <div className={styles.iconWrapper}>
        <Leaf className={styles.icon} size={28} />
      </div>
      <div className={styles.textContainer}>
        <h1 className={styles.title}>
          <span className={styles.ssom}>SS OM</span> <span className={styles.bharat}>BHARAT</span>
        </h1>
        <p className={styles.subtitle}>AGRICULTURE • INNOVATION • PROSPERITY</p>
      </div>
    </div>
  );
}
