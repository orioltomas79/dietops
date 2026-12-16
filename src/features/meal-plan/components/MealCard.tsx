import { ClockIcon } from '../../../components/icons/icons';
import { cx } from '../../../lib/classNames';
import type { Meal } from '../types';
import styles from './MealCard.module.css';
import { MealTypeIcon } from './MealTypeIcon';

type MealCardProps = {
  meal: Meal;
  /** Load the image immediately (for cards visible on first paint). */
  priority?: boolean;
};

export function MealCard({ meal, priority = false }: MealCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <img
          className={styles.image}
          src={meal.image}
          alt={meal.title}
          loading={priority ? 'eager' : 'lazy'}
        />
        <span className={cx(styles.typeIcon, styles[meal.type])}>
          <MealTypeIcon type={meal.type} size={21} strokeWidth={1.7} />
        </span>
      </div>
      <div className={styles.content}>
        <div className={styles.meta}>
          <span className={styles.label}>{meal.label}</span>
          <span className={styles.time}>
            <ClockIcon size={16} strokeWidth={1.7} />
            <time>{meal.time}</time>
          </span>
        </div>
        <h3 className={styles.title}>{meal.title}</h3>
        <p className={styles.description}>{meal.description}</p>
      </div>
    </article>
  );
}
