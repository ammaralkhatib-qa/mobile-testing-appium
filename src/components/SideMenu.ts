import { $ } from '@wdio/globals';
import { TIMEOUTS } from '../screens/BaseScreen.js';
import { byA11y, byAndroidId, byText } from '../support/selectors.js';
import { header } from './Header.js';

/** Navigation drawer. The last entry toggles between "Log In" and "Log Out". */
class SideMenu {
  readonly loginItem = byA11y('Login Menu Item');
  readonly logoutItem = byA11y('Logout Menu Item');
  private readonly confirmButton = byAndroidId('button1');

  async open(): Promise<void> {
    await header.openMenu();
    await $(byText('Catalog')).waitForDisplayed({ timeout: TIMEOUTS.element });
  }

  async goToLogin(): Promise<void> {
    await this.open();
    await $(this.loginItem).click();
  }

  /** Logs out and confirms the "Are you sure you want to logout" dialog. */
  async logOut(): Promise<void> {
    await this.open();
    await $(this.logoutItem).click();
    const confirm = $(this.confirmButton);
    await confirm.waitForDisplayed({ timeout: TIMEOUTS.element });
    await confirm.click();
  }
}

export const sideMenu = new SideMenu();
