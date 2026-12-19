import { vi } from 'vitest';

/** Stub jsdom's missing matchMedia and allow tests to cross a breakpoint. */
export function mockMatchMedia(matches: boolean) {
  const media = Object.assign(new EventTarget(), {
    matches,
  });
  vi.stubGlobal('matchMedia', () => media);

  return (next: boolean) => {
    media.matches = next;
    media.dispatchEvent(new Event('change'));
  };
}
