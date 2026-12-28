import { useCallback, useEffect, useRef, useState } from 'react';

import { getReviewAccess } from '../api/testService/tests';
import type { ApiReviewAccess } from '../types';

interface AccessRequest {
  owner: string;
  controller: AbortController;
  promise: Promise<ApiReviewAccess>;
}

export function useSubscription(userId?: string) {
  const pending = useRef<AccessRequest | null>(null);
  const [snapshot, setSnapshot] = useState<{ owner: string; access: ApiReviewAccess | null }>();

  if (snapshot && snapshot.owner !== userId) setSnapshot(undefined);

  const refreshAccess = useCallback(() => {
    if (!userId) return Promise.resolve(undefined);
    if (pending.current?.owner === userId) return pending.current.promise;

    const controller = new AbortController();
    const promise = getReviewAccess(controller.signal)
      .then(({ subscribed, free_monthly }) => {
        if (typeof subscribed !== 'boolean') throw new Error('Missing subscription status');
        const access = { subscribed, free_monthly };
        if (!controller.signal.aborted) setSnapshot({ owner: userId, access });
        return access;
      })
      .catch((error) => {
        if (!controller.signal.aborted) setSnapshot({ owner: userId, access: null });
        throw error;
      })
      .finally(() => {
        if (pending.current?.controller === controller) pending.current = null;
      });

    pending.current = { owner: userId, controller, promise };
    return promise;
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    const handleRefresh = () => {
      if (!document.hidden) void refreshAccess().catch(() => {});
    };

    handleRefresh();
    document.addEventListener('visibilitychange', handleRefresh);
    window.addEventListener('online', handleRefresh);
    return () => {
      document.removeEventListener('visibilitychange', handleRefresh);
      window.removeEventListener('online', handleRefresh);
      if (pending.current?.owner === userId) {
        pending.current.controller.abort();
        pending.current = null;
      }
    };
  }, [userId, refreshAccess]);

  const access = snapshot && snapshot.owner === userId ? snapshot.access : undefined;
  return { access, refreshAccess };
}
