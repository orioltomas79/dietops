import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { getMealsForDate } from './features/meal-plan/mealPlan';
import { SHOPPING_LIST_REVISION, STORES } from './features/shopping-list/data/stores';
import { SHOPPING_LIST_STORAGE_KEY } from './features/shopping-list/hooks/useShoppingList';
import type { Product } from './features/shopping-list/types';
import { mockMatchMedia } from './test/mockMatchMedia';

const products = STORES.flatMap((store) => store.products);

function productButton({ name, quantity }: Product, pressed: boolean) {
  return screen.getByRole('button', { name: `Comprar ${name}, ${quantity}`, pressed });
}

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
    const titles = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(getMealsForDate(new Date(2025, 0, day)).map((meal) => meal.title));
  }

  it('updates the plan at local midnight and schedules the following day', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 0, 6, 23, 59, 59));
    render(<App />);

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('7 de enero de 2025')).toBeInTheDocument();
    expect(screen.getByText('Hoy')).toBeInTheDocument();
    expectMealsForDay(7);

    act(() => vi.advanceTimersByTime(24 * 60 * 60 * 1000));
    expect(screen.getByText('8 de enero de 2025')).toBeInTheDocument();
  });

  it('catches up when a suspended tab becomes visible', () => {
    render(<App />);
    vi.setSystemTime(new Date(2025, 0, 9, 8));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByText('9 de enero de 2025')).toBeInTheDocument();
    expectMealsForDay(9);
  });

  it('updates the Hoy badge without moving a manually selected date', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Ir al día siguiente' }));

    vi.setSystemTime(new Date(2025, 0, 7, 8));
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(screen.getByText('Hoy')).toBeInTheDocument();

    vi.setSystemTime(new Date(2025, 0, 8, 8));
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(screen.getByText('7 de enero de 2025')).toBeInTheDocument();
    expect(screen.queryByText('Hoy')).not.toBeInTheDocument();
  });

  it('shows today and moves between days', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: '6 de enero de 2025' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hoy')).toBeInTheDocument();
    expectMealsForDay(6);

    await user.click(screen.getByRole('button', { name: 'Ir al día siguiente' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '7 de enero de 2025' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Hoy')).not.toBeInTheDocument();
    expectMealsForDay(7);

    await user.click(screen.getByRole('button', { name: 'Ir al día anterior' }));
    await user.click(screen.getByRole('button', { name: 'Ir al día anterior' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '5 de enero de 2025' }),
    ).toBeInTheDocument();
    expectMealsForDay(5);
  });
});

describe('navigation', () => {
  it('switches views with the hash URL and keeps the selected day', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Ir al día siguiente' }));
    await user.click(screen.getByRole('link', { name: /Lista de compra/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Lista de la compra' }),
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/compra');
    expect(screen.getByRole('link', { name: /Lista de compra/ })).toHaveAttribute(
      'aria-current',
      'page',
    );

    const [product] = products;
    await user.click(productButton(product, false));
    await user.click(screen.getByRole('link', { name: 'Opciones de comidas' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Opciones de comidas' }),
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/opciones');
    expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName(
      'Opciones de comidas',
    );
    await user.click(screen.getByRole('link', { name: /Lista de compra.*1 por comprar/ }));
    await screen.findByRole('heading', { level: 1, name: 'Lista de la compra' });
    expect(productButton(product, true)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Plan diario' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: '7 de enero de 2025' }),
    ).toBeInTheDocument();
  });

  it('opens the shopping list directly from the URL', () => {
    window.location.hash = '#/compra';
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Lista de la compra' }),
    ).toBeInTheDocument();
  });

  it('opens the meal options directly from the URL', () => {
    window.location.hash = '#/opciones';
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Opciones de comidas' }),
    ).toBeInTheDocument();
  });
});

describe('shopping list', () => {
  const [first, second] = products;

  it('marks products to buy, updates the counters and saves them', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/compra';
    render(<App />);

    await user.click(productButton(first, false));
    await user.click(productButton(second, false));

    expect(productButton(first, true)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Lista de compra.*2 por comprar/ }),
    ).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [first.id, second.id],
    });

    await user.click(productButton(first, true));

    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [second.id],
    });
  });

  it('restores selections after reload with the same revision', () => {
    window.localStorage.setItem(
      SHOPPING_LIST_STORAGE_KEY,
      JSON.stringify({
        revision: SHOPPING_LIST_REVISION,
        productIds: [first.id],
      }),
    );
    window.location.hash = '#/compra';
    const { unmount } = render(<App />);

    expect(productButton(first, true)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Lista de compra.*1 por comprar/ }),
    ).toBeInTheDocument();
    unmount();
    render(<App />);
    expect(productButton(first, true)).toBeInTheDocument();
  });

  it('keeps checked products that are still needed after the menu changes', () => {
    window.localStorage.setItem(
      SHOPPING_LIST_STORAGE_KEY,
      JSON.stringify({
        revision: SHOPPING_LIST_REVISION,
        productIds: ['removed-from-menu', first.id],
      }),
    );
    window.location.hash = '#/compra';
    render(<App />);

    expect(productButton(first, true)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Lista de compra.*1 por comprar/ }),
    ).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!).productIds).toEqual([
      first.id,
    ]);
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

    expect(productButton(first, false)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lista de compra' })).toBeInTheDocument();
    expect(
      screen.getByText(`de ${products.length}`, { exact: false }).parentElement,
    ).toHaveTextContent('0');
    expect(JSON.parse(window.localStorage.getItem(SHOPPING_LIST_STORAGE_KEY)!)).toEqual({
      revision: SHOPPING_LIST_REVISION,
      productIds: [],
    });
  });

  function storeHeader(index: number) {
    const store = screen.getByRole('region', { name: STORES[index].name });
    return within(store).getAllByRole('button')[0];
  }

  it('on compact screens starts closed and keeps only one store open', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup();
    window.location.hash = '#/compra';
    render(<App />);

    expect(storeHeader(0)).toHaveAttribute('aria-expanded', 'false');
    expect(storeHeader(1)).toHaveAttribute('aria-expanded', 'false');

    await user.click(storeHeader(0));
    expect(storeHeader(0)).toHaveAttribute('aria-expanded', 'true');

    await user.click(storeHeader(1));
    expect(storeHeader(1)).toHaveAttribute('aria-expanded', 'true');
    expect(storeHeader(0)).toHaveAttribute('aria-expanded', 'false');
  });

  it('on wide screens starts with every store open', () => {
    window.location.hash = '#/compra';
    render(<App />);

    for (const { name } of STORES) {
      const store = screen.getByRole('region', { name });
      expect(within(store).getAllByRole('button')[0]).toHaveAttribute('aria-expanded', 'true');
    }
  });

  it('keeps independent store selections when crossing the compact breakpoint', async () => {
    const setCompact = mockMatchMedia(false);
    const user = userEvent.setup();
    window.location.hash = '#/compra';
    render(<App />);

    await user.click(storeHeader(0));
    act(() => setCompact(true));
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0);
    await user.click(storeHeader(0));

    act(() => setCompact(false));
    expect(storeHeader(0)).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(STORES.length - 1);

    act(() => setCompact(true));
    expect(screen.getAllByRole('button', { expanded: true })).toEqual([storeHeader(0)]);
  });
});
