import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

function readStorage<T>(key: string, fallback: T, decode: (value: unknown) => T | undefined): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return decode(JSON.parse(raw)) ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * `useState` that is persisted as JSON in localStorage.
 * Invalid or unreadable stored values fall back to `initialValue`.
 */
export function useLocalStorageState<T>(
  key: string,
  initialValue: T,
  decode: (value: unknown) => T | undefined,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue, decode));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked; state still works for the current session.
    }
  }, [key, value]);

  return [value, setValue];
}
