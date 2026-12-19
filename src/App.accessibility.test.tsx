import { render } from '@testing-library/react';
import axe from 'axe-core';
import { beforeEach, expect, it, vi } from 'vitest';
import App from './App';
import { routes } from './routes';

beforeEach(() => {
  // jsdom logs an error when axe probes for canvas support.
  const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  return () => context.mockRestore();
});

it.each(Object.values(routes))('checks accessibility on %s', async (route) => {
  window.location.hash = route;
  const { container } = render(<App />);
  const { violations } = await axe.run(container, {
    // jsdom has no layout or canvas for measuring contrast.
    rules: { 'color-contrast': { enabled: false } },
  });

  expect(
    violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map(({ target }) => target),
    })),
  ).toEqual([]);
});
