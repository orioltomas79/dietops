import { useState } from 'react';
import styles from './App.module.css';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { MealOptionsPage } from './features/meal-plan/components/MealOptionsPage';
import { MealPlanPage } from './features/meal-plan/components/MealPlanPage';
import { ShoppingListPage } from './features/shopping-list/components/ShoppingListPage';
import { useShoppingList } from './features/shopping-list/hooks/useShoppingList';
import { useToday } from './hooks/useToday';
import { isSameDay } from './lib/date';
import { useRoute } from './routes';

export default function App() {
  const route = useRoute();
  const today = useToday();
  // Follow today until the user picks a different day, even across route changes.
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const shoppingList = useShoppingList();

  return (
    <div className={styles.shell}>
      <Header activeRoute={route} pendingProducts={shoppingList.toBuy.size} />

      {route === 'plan' && (
        <MealPlanPage
          date={selectedDate ?? today}
          today={today}
          onDateChange={(date) => setSelectedDate(isSameDay(date, today) ? null : date)}
        />
      )}
      {route === 'shopping' && <ShoppingListPage {...shoppingList} />}
      {route === 'options' && <MealOptionsPage />}

      <Footer />
    </div>
  );
}
