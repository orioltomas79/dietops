import { Eyebrow } from '../../../components/Eyebrow/Eyebrow';
import { Page } from '../../../components/Page/Page';
import { cx } from '../../../lib/classNames';
import animations from '../../../styles/animations.module.css';
import { STORES, TOTAL_PRODUCTS } from '../data/stores';
import type { ShoppingList } from '../hooks/useShoppingList';
import { useStoreAccordion } from '../hooks/useStoreAccordion';
import styles from './ShoppingListPage.module.css';
import { StoreCard } from './StoreCard';

const STORE_IDS = STORES.map((store) => store.id);

export function ShoppingListPage({ toBuy, toggleProduct }: ShoppingList) {
  const { expanded, toggleStore } = useStoreAccordion(STORE_IDS);

  return (
    <Page>
      <section className={styles.hero}>
        <div>
          <Eyebrow>Plan completo · 7 días</Eyebrow>
          <h1 className={styles.title}>Lista de la compra</h1>
          <p className={styles.intro}>
            Abre cada establecimiento y marca únicamente lo que necesitas comprar.
          </p>
        </div>
        <p className={styles.summary} aria-live="polite">
          <span className={styles.summaryNumber}>{toBuy.size}</span>
          <span>
            de {TOTAL_PRODUCTS}
            <br />
            por comprar
          </span>
        </p>
      </section>

      <div className={cx(styles.storeList, animations.reveal)}>
        {STORES.map((store) => (
          <StoreCard
            key={store.id}
            store={store}
            toBuy={toBuy}
            isExpanded={expanded.has(store.id)}
            onToggleExpanded={() => toggleStore(store.id)}
            onToggleProduct={toggleProduct}
          />
        ))}
      </div>
    </Page>
  );
}
