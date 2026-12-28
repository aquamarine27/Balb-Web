import axios, { isAxiosError, type AxiosInstance } from 'axios';

import { BASE_URL } from './endpoints';

// Region event (App)
export const REGION_UNAVAILABLE = 'balb:region-unavailable';

// Connectivity errors (Pages)
const NETWORK_ERRORS = ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'];
const OFFLINE_STATUSES = [502, 503, 504];

export function isRegionBlocked(error: unknown) {
  return (
    isAxiosError(error) &&
    (error.response?.status === 451 || error.response?.data?.error?.code === 'region_unavailable')
  );
}

// Page requests only
export function isOffline(error: unknown) {
  if (!isAxiosError(error) || axios.isCancel(error)) return false;
  if (!error.response) return NETWORK_ERRORS.includes(error.code ?? '');

  const { status, data } = error.response;
  return OFFLINE_STATUSES.includes(status) && data?.error?.code !== 'generation_unavailable';
}

export function watchRegion(client: AxiosInstance) {
  client.interceptors.response.use(undefined, (error: unknown) => {
    if (isRegionBlocked(error)) window.dispatchEvent(new Event(REGION_UNAVAILABLE));
    return Promise.reject(error);
  });
}

// No bearer token
export const publicApi = axios.create({ baseURL: BASE_URL });
watchRegion(publicApi);
