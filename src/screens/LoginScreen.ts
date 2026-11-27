import type { Credentials } from '../data/users.js';
import { byId, scrollIntoView, uiDescription, uiResourceId } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';

class LoginScreen extends BaseScreen {
  protected readonly anchor = byId('loginTV');
  private readonly usernameField = scrollIntoView(uiResourceId('nameET'));
  private readonly passwordField = scrollIntoView(uiResourceId('passwordET'));
  private readonly loginButton = uiDescription('Tap to login with given credentials');
  private readonly usernameError = scrollIntoView(uiResourceId('nameErrorTV'));
  private readonly passwordError = scrollIntoView(uiResourceId('passwordErrorTV'));

  async logIn({ username, password }: Credentials): Promise<void> {
    await this.type(this.usernameField, username);
    await this.type(this.passwordField, password);
    await this.hideKeyboard();
    await this.scrollAndTap(this.loginButton);
  }

  async usernameErrorText(): Promise<string> {
    return this.textOf(this.usernameError);
  }

  /** The app reuses the password error label for "locked out" as well. */
  async passwordErrorText(): Promise<string> {
    return this.textOf(this.passwordError);
  }
}

export const loginScreen = new LoginScreen();
