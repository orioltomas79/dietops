import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import diet from '../../../../data/diet.json';
import afternoon from '../../../../data/meal-options/meals/afternoon.json';
import breakfast from '../../../../data/meal-options/meals/breakfast.json';
import dinner from '../../../../data/meal-options/meals/dinner.json';
import lunch from '../../../../data/meal-options/meals/lunch.json';
import { getMealImage } from '../mealPlan';
import type { MealType } from '../types';
import { MealOptionsPage } from './MealOptionsPage';

const catalogs = { breakfast, lunch, afternoon, dinner };
const slotOrder = ['breakfast', 'lunch', 'afternoon', 'dinner'] as const;

function expectSectionMatches(sectionEl: HTMLElement, type: MealType) {
  const section = within(sectionEl);
  expect(section.getByRole('heading', { level: 2 })).toHaveTextContent(
    diet.slots.find((slot) => slot.type === type)!.label,
  );
  const cards = section.getAllByRole('article');
  expect(cards).toHaveLength(catalogs[type].options.length);
  catalogs[type].options.forEach(({ id, title, description }, i) => {
    const card = within(cards[i]);
    expect(card.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(card.getByText(description)).toBeInTheDocument();
    expect(card.getByRole('img', { name: title })).toHaveAttribute('src', getMealImage(type, id));
  });
}

it('defaults to the first meal slot and lists all filter buttons with counts', () => {
  render(<MealOptionsPage />);
  const filterGroup = screen.getByRole('group', { name: 'Filtrar por comida' });
  const buttons = within(filterGroup).getAllByRole('button');
  const totalCount = slotOrder.reduce((sum, type) => sum + catalogs[type].options.length, 0);

  expect(buttons).toHaveLength(5);
  slotOrder.forEach((type, index) => {
    const label = diet.slots.find((slot) => slot.type === type)!.label;
    expect(buttons[index]).toHaveTextContent(`${label}${catalogs[type].options.length}`);
    expect(buttons[index]).toHaveAttribute('aria-pressed', index === 0 ? 'true' : 'false');
  });
  expect(buttons[4]).toHaveTextContent(`Todas${totalCount}`);
  expect(buttons[4]).toHaveAttribute('aria-pressed', 'false');

  const sections = screen.getAllByRole('region');
  expect(sections).toHaveLength(1);
  expectSectionMatches(sections[0], 'breakfast');
});

it('switches directly to dinner options when Cena is clicked', async () => {
  const user = userEvent.setup();
  render(<MealOptionsPage />);

  await user.click(screen.getByRole('button', { name: /Cena/ }));

  expect(screen.getByRole('button', { name: /Cena/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /Desayuno/ })).toHaveAttribute('aria-pressed', 'false');

  const sections = screen.getAllByRole('region');
  expect(sections).toHaveLength(1);
  expectSectionMatches(sections[0], 'dinner');
});

it('shows the full catalogs in meal order when Todas is selected', async () => {
  const user = userEvent.setup();
  render(<MealOptionsPage />);

  await user.click(screen.getByRole('button', { name: /Todas/ }));

  expect(screen.getByRole('button', { name: /Todas/ })).toHaveAttribute('aria-pressed', 'true');
  const sections = screen.getAllByRole('region');
  expect(sections).toHaveLength(4);
  slotOrder.forEach((type, index) => {
    expectSectionMatches(sections[index], type);
  });
});
