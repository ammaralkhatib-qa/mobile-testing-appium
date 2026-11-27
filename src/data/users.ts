export interface Credentials {
  username: string;
  password: string;
}

/** Demo accounts listed on the app's own login screen (public, not secrets). */
export const users = {
  standard: { username: 'bod@example.com', password: '10203040' },
  lockedOut: { username: 'alice@example.com', password: '10203040' },
} as const satisfies Record<string, Credentials>;

export const loginMessages = {
  usernameRequired: 'Username is required',
  passwordRequired: 'Enter Password',
  lockedOut: 'Sorry this user has been locked out.',
} as const;
