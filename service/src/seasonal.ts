import { useEffect, useState } from 'react';

// New Year (useSeason)
const NEW_YEAR = {
  start: { month: 12, day: 10 },
  end: { month: 1, day: 15 },
} as const;

export function getSeason(date = new Date()): 'new-year' | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const isDecemberSeason = month === NEW_YEAR.start.month && day >= NEW_YEAR.start.day;
  const isJanuarySeason = month === NEW_YEAR.end.month && day <= NEW_YEAR.end.day;

  return isDecemberSeason || isJanuarySeason ? 'new-year' : null;
}

export function useSeason() {
  const [season, setSeason] = useState(getSeason);

  useEffect(() => {
    let timer: number;

    const handleSeasonChange = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setSeason(getSeason(now));

      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(handleSeasonChange, midnight.getTime() - now.getTime());
    };

    handleSeasonChange();
    document.addEventListener('visibilitychange', handleSeasonChange);
    window.addEventListener('focus', handleSeasonChange);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleSeasonChange);
      window.removeEventListener('focus', handleSeasonChange);
    };
  }, []);

  return season;
}
