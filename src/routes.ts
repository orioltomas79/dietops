import { useLocationHash } from './hooks/useLocationHash';

// Hash routes so the static build works on GitHub Pages without server rewrites.
export const routes = {
  plan: '#/plan',
  shopping: '#/compra',
  options: '#/opciones',
} as const;

export type RouteId = keyof typeof routes;

export function resolveRoute(hash: string): RouteId {
  if (hash === routes.options) return 'options';
  return hash === routes.shopping ? 'shopping' : 'plan';
}

export function useRoute(): RouteId {
  return resolveRoute(useLocationHash());
}
