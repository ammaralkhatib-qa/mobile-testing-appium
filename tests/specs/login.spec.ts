import { $, expect } from '@wdio/globals';
import { sideMenu } from '../../src/components/SideMenu.js';
import { loginMessages, users } from '../../src/data/users.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { loginScreen } from '../../src/screens/LoginScreen.js';
import { restartApp, saveEvidence } from '../../src/support/app.js';

describe('Login', () => {
  beforeEach(async () => {
    await restartApp();
    await sideMenu.goToLogin();
    await loginScreen.waitForScreen();
  });

  it('logs in a valid user and returns to the catalog', async () => {
    await loginScreen.logIn(users.standard);

    await catalogScreen.waitForScreen();
    await sideMenu.open();
    await expect($(sideMenu.logoutItem)).toBeDisplayed();
  });

  it('logs out and offers "Log In" again', async () => {
    await loginScreen.logIn(users.standard);
    await catalogScreen.waitForScreen();

    await sideMenu.logOut();

    await loginScreen.waitForScreen();
    await sideMenu.open();
    await expect($(sideMenu.loginItem)).toBeDisplayed();
  });

  it('blocks a locked-out user with a clear message', async () => {
    await loginScreen.logIn(users.lockedOut);

    await expect(await loginScreen.passwordErrorText()).toBe(loginMessages.lockedOut);
    await expect(await loginScreen.isShown()).toBe(true);
    await saveEvidence('login locked-out user');
  });

  // Equivalence partitions for missing input: no username / username without password.
  it('requires a username', async () => {
    await loginScreen.logIn({ username: '', password: users.standard.password });

    await expect(await loginScreen.usernameErrorText()).toBe(loginMessages.usernameRequired);
  });

  it('requires a password', async () => {
    await loginScreen.logIn({ username: users.standard.username, password: '' });

    await expect(await loginScreen.passwordErrorText()).toBe(loginMessages.passwordRequired);
  });
});
