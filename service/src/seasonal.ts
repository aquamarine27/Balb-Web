import { useEffect, useState } from 'react';

// For New Year Context
const NEW_YEAR = {
  start: { month: 12, day: 10 },
  end: { month: 1, day: 15 },
} as const;

export function getSeason(date = new Date()): 'new-year' | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const inDecember = month === NEW_YEAR.start.month && day >= NEW_YEAR.start.day;
  const inJanuary = month === NEW_YEAR.end.month && day <= NEW_YEAR.end.day;
  return inDecember || inJanuary ? 'new-year' : null;
}

export function useSeason() {
  const [season, setSeason] = useState(getSeason);

  useEffect(() => {
    let timer: number;
    const update = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setSeason(getSeason(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(update, midnight.getTime() - now.getTime());
    };

    update();
    document.addEventListener('visibilitychange', update);
    window.addEventListener('focus', update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('focus', update);
    };
  }, []);

  return season;
}
