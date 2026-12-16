import { useState } from 'react';
import styles from './App.module.css';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { MealOptionsPage } from './features/meal-plan/components/MealOptionsPage';
import { MealPlanPage } from './features/meal-plan/components/MealPlanPage';
import { ShoppingListPage } from './features/shopping-list/components/ShoppingListPage';
import { useShoppingList } from './features/shopping-list/hooks/useShoppingList';
import { startOfDay } from './lib/date';
import { useRoute } from './routes';

export default function App() {
  const route = useRoute();
  const [today] = useState(() => startOfDay(new Date()));
  // Kept here (not in MealPlanPage) so the chosen day survives a switch to the shopping list.
  const [selectedDate, setSelectedDate] = useState(today);
  const shoppingList = useShoppingList();

  return (
    <div className={styles.shell}>
      <Header activeRoute={route} pendingProducts={shoppingList.toBuy.size} />

      {route === 'plan' && (
        <MealPlanPage date={selectedDate} today={today} onDateChange={setSelectedDate} />
      )}
      {route === 'shopping' && <ShoppingListPage {...shoppingList} />}
      {route === 'options' && <MealOptionsPage />}

      <Footer />
    </div>
  );
}
