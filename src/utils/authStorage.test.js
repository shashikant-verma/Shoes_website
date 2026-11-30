import { clearAuthData, getAuthData, setAuthData } from './authStorage';

describe('auth storage by application route', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  test('keeps customer and admin sessions separate', () => {
    const adminAuth = { token: 'admin-token', user: { role: 'ADMIN' }, userType: 'admin' };
    const customerAuth = { token: 'customer-token', user: { role: 'USER' }, userType: 'user' };

    window.history.pushState({}, '', '/admin');
    setAuthData(adminAuth);
    window.history.replaceState({}, '', '/');
    expect(getAuthData()).toBeNull();

    setAuthData(customerAuth);
    window.history.replaceState({}, '', '/admin');
    expect(getAuthData()).toEqual(adminAuth);

    window.history.replaceState({}, '', '/');
    expect(getAuthData()).toEqual(customerAuth);
  });

  test('clears only the session for the active route', () => {
    const adminAuth = { token: 'admin-token', user: { role: 'ADMIN' }, userType: 'admin' };
    const customerAuth = { token: 'customer-token', user: { role: 'USER' }, userType: 'user' };

    setAuthData(customerAuth);
    window.history.pushState({}, '', '/admin');
    setAuthData(adminAuth);
    clearAuthData();

    expect(getAuthData()).toBeNull();
    window.history.replaceState({}, '', '/');
    expect(getAuthData()).toEqual(customerAuth);
  });
});
