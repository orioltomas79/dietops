import { useId } from 'react';
import { ChevronIcon } from '../../../components/icons/icons';
import { cx } from '../../../lib/classNames';
import type { Store } from '../types';
import { ProductRow } from './ProductRow';
import styles from './StoreCard.module.css';
import { StoreIcon } from './StoreIcon';

type StoreCardProps = {
  store: Store;
  toBuy: ReadonlySet<string>;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onToggleProduct: (productId: string) => void;
};

export function StoreCard({
  store,
  toBuy,
  isExpanded,
  onToggleExpanded,
  onToggleProduct,
}: StoreCardProps) {
  const nameId = useId();
  const productsId = useId();
  const pendingInStore = store.products.filter((product) => toBuy.has(product.id)).length;

  return (
    <section className={styles.card} aria-labelledby={nameId}>
      <button
        className={styles.header}
        type="button"
        onClick={onToggleExpanded}
        aria-expanded={isExpanded}
        aria-controls={productsId}
      >
        <span className={cx(styles.icon, styles[store.id])}>
          <StoreIcon storeId={store.id} size={23} strokeWidth={1.7} />
        </span>
        <span className={styles.titleBlock}>
          <span className={styles.name} id={nameId}>
            {store.name}
          </span>
          <span className={styles.description}>{store.description}</span>
        </span>
        <span className={styles.count}>
          <strong>{pendingInStore}</strong>
          <span className={styles.countWide}>
            {' '}
            por comprar · {store.products.length} productos
          </span>
          <span className={styles.countCompact}> comprar</span>
        </span>
        <ChevronIcon direction={isExpanded ? 'down' : 'right'} className={styles.chevron} />
      </button>

      <div className={styles.productList} id={productsId} hidden={!isExpanded}>
        {store.products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            toBuy={toBuy.has(product.id)}
            onToggle={onToggleProduct}
          />
        ))}
      </div>
    </section>
  );
}
