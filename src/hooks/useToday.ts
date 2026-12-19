import { useEffect, useState } from 'react';
import { addDays, startOfDay } from '../lib/date';

export function useToday() {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    let timer: number;

    function refresh() {
      window.clearTimeout(timer);
      const now = new Date();
      const day = startOfDay(now);
      setToday((current) => (current.getTime() === day.getTime() ? current : day));
      // Local midnight can be 23 or 25 hours away on daylight-saving changes.
      timer = window.setTimeout(refresh, addDays(day, 1).getTime() - now.getTime());
    }

    function onVisibilityChange() {
      if (!document.hidden) refresh();
    }

    refresh();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return today;
}
