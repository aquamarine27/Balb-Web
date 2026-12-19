import { LEGACY_TOKEN_KEYS, STORAGE_KEYS } from '../../constants';

let access: string | null = null;

function store(fn: (s: Storage) => void) {
  try {
    fn(localStorage);
  } catch {
  }
}

store((s) => LEGACY_TOKEN_KEYS.forEach((key) => s.removeItem(key)));

export const tokens = {
  get access() {
    return access;
  },
  get hasSession() {
    let on = false;
    store((s) => (on = s.getItem(STORAGE_KEYS.session) === '1'));
    return on;
  },
  set(token: string) {
    access = token;
    store((s) => s.setItem(STORAGE_KEYS.session, '1'));
  },
  clear() {
    access = null;
    store((s) => s.removeItem(STORAGE_KEYS.session));
  },
};
