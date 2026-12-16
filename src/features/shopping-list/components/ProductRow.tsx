import { CheckIcon } from '../../../components/icons/icons';
import type { Product } from '../types';
import styles from './ProductRow.module.css';

type ProductRowProps = {
  product: Product;
  toBuy: boolean;
  onToggle: (productId: string) => void;
};

export function ProductRow({ product, toBuy, onToggle }: ProductRowProps) {
  return (
    <button
      className={styles.row}
      type="button"
      onClick={() => onToggle(product.id)}
      aria-pressed={toBuy}
      aria-label={`${product.name}: ${toBuy ? 'marcado para comprar' : 'ya lo tengo'}`}
    >
      <span className={styles.check}>{toBuy && <CheckIcon size={16} strokeWidth={2.4} />}</span>
      <span className={styles.main}>
        <span className={styles.name}>{product.name}</span>
        <span className={styles.quantity}>{product.quantity}</span>
      </span>
      <span className={styles.status}>{toBuy ? 'Comprar' : 'Ya tengo'}</span>
    </button>
  );
}
