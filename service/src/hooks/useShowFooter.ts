import { useLayoutEffect } from 'react';
import { useOutletContext } from 'react-router';

export type ShowFooter = (show: boolean) => void;

// хук который показывает футер в любом случаи
export function useShowFooter() {
  const show = useOutletContext<ShowFooter | undefined>();
  useLayoutEffect(() => {
    show?.(true);
    return () => show?.(false);
  }, [show]);
}
