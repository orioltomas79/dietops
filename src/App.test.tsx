import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { getMealsForDate } from './features/meal-plan/mealPlan';
import { SHOPPING_LIST_REVISION, STORES } from './features/shopping-list/data/stores';
import { SHOPPING_LIST_STORAGE_KEY } from './features/shopping-list/hooks/useShoppingList';
import { mockMatchMedia } from './test/mockMatchMedia';

beforeEach(() => {
  // Monday 6 January 2025 = first plan of the weekly rotation.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2025, 0, 6, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('daily plan', () => {
  function expectMealsForDay(day: number) {
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(getMealsForDate(new Date(2025, 0, day)).map((meal) => meal.title));
  }

  it('shows today and moves between days', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: '6 de enero de 2025' })).toBeInTheDocument();
    expect(screen.getByText('Hoy')).toBeInTheDocument();
    expectMealsForDay(6);

    await user.click(screen.getByRole('button', { name: 'Ir al día siguiente' }));

    expect(screen.getByRole('heading', { level: 1, name: '7 de enero de 2025' })).toBeInTheDocument();
    expect(screen.queryByText('Hoy')).not.toBeInTheDocument();
    expectMealsForDay(7);

    await user.click(screen.getByRole('button', { name: 'Ir al día anterior' }));
    await user.click(screen.getByRole('button', { name: 'Ir al día anterior' }));

    expect(screen.getByRole('heading', { level: 1, name: '5 de enero de 2025' })).toBeInTheDocument();
    expectMealsForDay(5);
  });
});

describe('navigation', () => {
  it('switches views with the hash URL and keeps the selected day', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Ir al día siguiente' }));
    await user.click(screen.getByRole('link', { name: /Lista de compra/ }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Lista de la compra' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/compra');
    expect(screen.getByRole('link', { name: /Lista de compra/ })).toHaveAttribute('aria-current', 'page');

    const product = STORES[0].products[0];
    await user.click(screen.getByRole('button', { name: `${product.name}: ya lo tengo` }));
    await user.click(screen.getByRole('link', { name: 'Opciones de comidas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Opciones de comidas' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/opciones');
    expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName('Opciones de comidas');
    await user.click(screen.getByRole('link', { name: /Lista de compra.*1 por comprar/ }));
    expect(await screen.findByRole('button', { name: `${product.name}: marcado para comprar` }))
      .toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('link', { name: 'Plan diario' }));

    expect(await screen.findByRole('heading', { level: 1, name: '7 de enero de 2025' })).toBeInTheDocument();
  });

  it('opens the shopping list directly from the URL', () => {
    window.location.hash = '#/compra';
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Lista de la compra' })).toBeInTheDocument();
  });

  it('opens the meal options directly from the URL', () => {
    window.location.hash = '#/opciones';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Opciones de comidas' })).toBeInTheDocument();
  });
});

describe('shopping list', () => {
  const products = STORES.flatMap((store) => store.products);
  const [first, second] = products;

  it('marks products to buy, updates the counters and saves them', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/compra';
    render(<App />);

    await user.click(screen.getByRole('button', { name: `${first.name}: ya lo tengo` }));
    await user.click(screen.getByRole('button', { name: `${second.name}: ya lo tengo` }));

    expect(screen.getByRole('button', { name: `${first.name}: marcado para comprar` })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Lista de compra.*2 por comprar/ })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [first.id, second.id],
    });

    await user.click(screen.getByRole('button', { name: `${first.name}: marcado para comprar` }));

    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [second.id],
    });
  });

  it('restores selections after reload with the same revision', () => {
    window.localStorage.setItem(SHOPPING_LIST_STORAGE_KEY, JSON.stringify({
      revision: SHOPPING_LIST_REVISION,
      productIds: [first.id],
    }));
    window.location.hash = '#/compra';
    const { unmount } = render(<App />);

    expect(screen.getByRole('button', { name: `${first.name}: marcado para comprar` })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Lista de compra.*1 por comprar/ })).toBeInTheDocument();
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: `${first.name}: marcado para comprar` })).toBeInTheDocument();
  });

  it.each([
    JSON.stringify({ revision: 'previous-revision', productIds: [first.id] }),
    JSON.stringify([first.id]),
    '{"not":"a list"}',
    JSON.stringify({ revision: SHOPPING_LIST_REVISION, productIds: ['missing'] }),
    '{',
  ])('starts empty for old or invalid stored data %#', (stored) => {
    window.localStorage.setItem(SHOPPING_LIST_STORAGE_KEY, stored);
    window.location.hash = '#/compra';
    render(<App />);

    expect(screen.getByRole('button', { name: `${first.name}: ya lo tengo` })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lista de compra' })).toBeInTheDocument();
    expect(screen.getByText(`de ${products.length}`, { exact: false }).parentElement).toHaveTextContent('0');
    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [],
    });
  });

  it('on compact screens starts closed and keeps only one store open', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();
    window.location.hash = '#/compra';
    render(<App />);

    const storeHeader = (name: string) =>
      within(screen.getByRole('region', { name })).getAllByRole('button')[0];

    expect(storeHeader('Sorli')).toHaveAttribute('aria-expanded', 'false');
    expect(storeHeader('Origo')).toHaveAttribute('aria-expanded', 'false');

    await user.click(storeHeader('Sorli'));
    expect(storeHeader('Sorli')).toHaveAttribute('aria-expanded', 'true');

    await user.click(storeHeader('Origo'));
    expect(storeHeader('Origo')).toHaveAttribute('aria-expanded', 'true');
    expect(storeHeader('Sorli')).toHaveAttribute('aria-expanded', 'false');
  });

  it('on wide screens starts with every store open', () => {
    window.location.hash = '#/compra';
    render(<App />);

    for (const name of ['Sorli', 'Origo', 'Clos Codina', 'Consum', 'Condis y La Sirena']) {
      const store = screen.getByRole('region', { name });
      expect(within(store).getAllByRole('button')[0]).toHaveAttribute('aria-expanded', 'true');
    }
  });
});
