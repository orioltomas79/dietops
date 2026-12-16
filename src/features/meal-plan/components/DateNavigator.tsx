import { ChevronIcon } from '../../../components/icons/icons';
import { cx } from '../../../lib/classNames';
import { formatLongDate, formatWeekday } from '../../../lib/date';
import styles from './DateNavigator.module.css';

type DateNavigatorProps = {
  date: Date;
  isToday: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function DateNavigator({ date, isToday, onPrevious, onNext }: DateNavigatorProps) {
  return (
    <section className={styles.panel} aria-label="Navegación por fecha">
      <button
        className={cx(styles.navButton, styles.previous)}
        type="button"
        onClick={onPrevious}
        aria-label="Ir al día anterior"
      >
        <ChevronIcon direction="left" />
        <span>Día anterior</span>
      </button>

      <div className={styles.heading} aria-live="polite">
        <div className={styles.eyebrow}>
          <span className={styles.weekday}>{formatWeekday(date)}</span>
          {isToday && <span className={styles.todayBadge}>Hoy</span>}
        </div>
        <h1 className={styles.title}>{formatLongDate(date)}</h1>
      </div>

      <button
        className={cx(styles.navButton, styles.next)}
        type="button"
        onClick={onNext}
        aria-label="Ir al día siguiente"
      >
        <span>Día siguiente</span>
        <ChevronIcon direction="right" />
      </button>
    </section>
  );
}
