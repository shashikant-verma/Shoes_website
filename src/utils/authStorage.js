const LEGACY_AUTH_KEY = 'auth';
const CUSTOMER_AUTH_KEY = 'auth-user';
const ADMIN_AUTH_KEY = 'auth-admin';

const isAdminAuth = (authData) =>
  authData?.userType === 'admin' || authData?.user?.role === 'ADMIN';

export const getAuthStorageKey = (pathname = window.location.pathname) =>
  pathname === '/admin' ? ADMIN_AUTH_KEY : CUSTOMER_AUTH_KEY;

export const getAuthData = () => {
  const activeKey = getAuthStorageKey();
  const storedAuth = localStorage.getItem(activeKey);

  if (storedAuth) {
    try {
      return JSON.parse(storedAuth);
    } catch {
      localStorage.removeItem(activeKey);
    }
  }

  const legacyAuth = localStorage.getItem(LEGACY_AUTH_KEY);
  if (!legacyAuth) return null;

  try {
    const authData = JSON.parse(legacyAuth);
    const belongsToAdmin = isAdminAuth(authData);
    if (belongsToAdmin !== (activeKey === ADMIN_AUTH_KEY)) return null;

    localStorage.setItem(activeKey, legacyAuth);
    localStorage.removeItem(LEGACY_AUTH_KEY);
    return authData;
  } catch {
    localStorage.removeItem(LEGACY_AUTH_KEY);
    return null;
  }
};

export const setAuthData = (authData) => {
  const key = isAdminAuth(authData) ? ADMIN_AUTH_KEY : CUSTOMER_AUTH_KEY;
  localStorage.setItem(key, JSON.stringify(authData));
};

export const clearAuthData = () => {
  const activeKey = getAuthStorageKey();
  localStorage.removeItem(activeKey);

  const legacyAuth = localStorage.getItem(LEGACY_AUTH_KEY);
  if (legacyAuth) {
    try {
      if (isAdminAuth(JSON.parse(legacyAuth)) === (activeKey === ADMIN_AUTH_KEY)) {
        localStorage.removeItem(LEGACY_AUTH_KEY);
      }
    } catch {
      localStorage.removeItem(LEGACY_AUTH_KEY);
    }
  }
};
