import { useMemo } from 'react';
import { Eyebrow } from '../../../components/Eyebrow/Eyebrow';
import { Page } from '../../../components/Page/Page';
import { cx } from '../../../lib/classNames';
import { addDays, isSameDay, toDateKey } from '../../../lib/date';
import animations from '../../../styles/animations.module.css';
import { getMealsForDate } from '../mealPlan';
import { DateNavigator } from './DateNavigator';
import { MealCard } from './MealCard';
import styles from './MealPlanPage.module.css';

// The first two cards are visible on load; the rest can load lazily.
const PRIORITY_IMAGES = 2;

type MealPlanPageProps = {
  date: Date;
  today: Date;
  onDateChange: (date: Date) => void;
};

export function MealPlanPage({ date, today, onDateChange }: MealPlanPageProps) {
  const meals = useMemo(() => getMealsForDate(date), [date]);

  return (
    <Page>
      <DateNavigator
        date={date}
        isToday={isSameDay(date, today)}
        onPrevious={() => onDateChange(addDays(date, -1))}
        onNext={() => onDateChange(addDays(date, 1))}
      />

      <section aria-labelledby="meal-list-title">
        <div className={styles.sectionHeading}>
          <div>
            <Eyebrow>Plan del día</Eyebrow>
            <h2 id="meal-list-title" className={styles.sectionTitle}>
              Tus comidas
            </h2>
          </div>
          <p className={styles.mealCount}>
            <span>{meals.length}</span> comidas
          </p>
        </div>

        {/* Keyed by date so the reveal animation runs again on every day change. */}
        <div className={cx(styles.mealList, animations.reveal)} key={toDateKey(date)}>
          {meals.map((meal, index) => (
            <MealCard key={meal.type} meal={meal} priority={index < PRIORITY_IMAGES} />
          ))}
        </div>
      </section>
    </Page>
  );
}
