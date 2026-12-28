import { LEGACY_TOKEN_KEYS, STORAGE_KEYS } from '../../constants';

let accessToken: string | null = null;

function withStorage(action: (storage: Storage) => void) {
  try {
    action(localStorage);
  } catch {
    // Storage unavailable
  }
}

withStorage((storage) => LEGACY_TOKEN_KEYS.forEach((key) => storage.removeItem(key)));

export const tokens = {
  get access() {
    return accessToken;
  },

  get hasSession() {
    let hasSession = false;
    withStorage((storage) => {
      hasSession = storage.getItem(STORAGE_KEYS.session) === '1';
    });
    return hasSession;
  },

  set(token: string) {
    accessToken = token;
    withStorage((storage) => storage.setItem(STORAGE_KEYS.session, '1'));
  },

  clear() {
    accessToken = null;
    withStorage((storage) => storage.removeItem(STORAGE_KEYS.session));
  },
};
