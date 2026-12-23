import axios, { isAxiosError, type AxiosInstance } from 'axios';
import { BASE_URL } from './endpoints';

export const REGION_UNAVAILABLE = 'balb:region-unavailable';

export function isRegionBlocked(error: unknown) {
  return (
    isAxiosError(error) &&
    (error.response?.status === 451 || error.response?.data?.error?.code === 'region_unavailable')
  );
}

// Only use this for page-level operations. Optional requests (e.g. AI
// reviews) keep their own retry state and never hide a completed result.
export function isOffline(error: unknown) {
  if (!isAxiosError(error) || axios.isCancel(error)) return false;
  if (!error.response) return ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'].includes(error.code ?? '');
  return (
    [502, 503, 504].includes(error.response.status) &&
    error.response.data?.error?.code !== 'generation_unavailable'
  );
}

export function watchRegion(client: AxiosInstance) {
  client.interceptors.response.use(undefined, (error: unknown) => {
    if (isRegionBlocked(error)) window.dispatchEvent(new Event(REGION_UNAVAILABLE));
    return Promise.reject(error);
  });
}

// Refresh and guest previews must stay independent of the bearer-token interceptor.
export const publicApi = axios.create({ baseURL: BASE_URL });
watchRegion(publicApi);
