import { routes, type RouteId } from '../../routes';
import { BookIcon, CalendarIcon, CartIcon, LeafIcon } from '../icons/icons';
import styles from './Header.module.css';

type HeaderProps = {
  activeRoute: RouteId;
  pendingProducts: number;
};

export function Header({ activeRoute, pendingProducts }: HeaderProps) {
  const currentFor = (route: RouteId) => (route === activeRoute ? 'page' : undefined);

  return (
    <header className={styles.header}>
      <a className={styles.brand} href={routes.plan}>
        <span className={styles.brandMark}>
          <LeafIcon size={26} />
        </span>
        <span className={styles.brandName}>Mi Dieta</span>
      </a>

      <nav className={styles.nav} aria-label="Secciones de Mi Dieta">
        <a className={styles.navLink} href={routes.plan} aria-current={currentFor('plan')}>
          <CalendarIcon size={17} />
          <span className={styles.label}>Plan diario</span>
        </a>
        <a className={styles.navLink} href={routes.shopping} aria-current={currentFor('shopping')}>
          <CartIcon size={17} />
          <span className={styles.label}>Lista de compra</span>
          {pendingProducts > 0 && (
            <>
              <span className={styles.count} aria-hidden="true">
                {pendingProducts}
              </span>
              <span className="visually-hidden">({pendingProducts} por comprar)</span>
            </>
          )}
        </a>
        <a className={styles.navLink} href={routes.options} aria-current={currentFor('options')}>
          <BookIcon size={17} />
          <span className={styles.label}>Opciones de comidas</span>
        </a>
      </nav>
    </header>
  );
}
