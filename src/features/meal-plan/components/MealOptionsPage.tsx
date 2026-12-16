import { useState } from 'react';
import { Page } from '../../../components/Page/Page';
import { getMealOptionGroups } from '../mealPlan';
import type { MealType } from '../types';
import { MealCard } from './MealCard';
import styles from './MealOptionsPage.module.css';

type MealFilter = MealType | 'all';

export function MealOptionsPage() {
  const groups = getMealOptionGroups();
  const [selectedFilter, setSelectedFilter] = useState<MealFilter>(
    () => groups[0]?.type ?? 'all',
  );
  const totalCount = groups.reduce((sum, group) => sum + group.options.length, 0);
  const visibleGroups =
    selectedFilter === 'all' ? groups : groups.filter((group) => group.type === selectedFilter);

  return (
    <Page>
      <h1 className={styles.title}>Opciones de comidas</h1>
      <div role="group" aria-label="Filtrar por comida" className={styles.filters}>
        {groups.map(({ type, label, options }) => (
          <button
            key={type}
            type="button"
            className={styles.filterButton}
            aria-pressed={selectedFilter === type}
            onClick={() => setSelectedFilter(type)}
          >
            <span>{label}</span>
            <span className={styles.count}>{options.length}</span>
          </button>
        ))}
        <button
          type="button"
          className={styles.filterButton}
          aria-pressed={selectedFilter === 'all'}
          onClick={() => setSelectedFilter('all')}
        >
          <span>Todas</span>
          <span className={styles.count}>{totalCount}</span>
        </button>
      </div>
      {visibleGroups.map(({ type, label, options }, groupIndex) => (
        <section key={type} className={styles.section} aria-labelledby={`options-${type}`}>
          <h2 id={`options-${type}`}>{label}</h2>
          {options.map((meal, index) => (
            <MealCard key={meal.id} meal={meal} priority={groupIndex === 0 && index < 2} />
          ))}
        </section>
      ))}
    </Page>
  );
}
