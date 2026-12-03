import type { AuthStatus } from './AuthProvider';

/**
 * Route guard rules, used by Stack.Protected / Drawer.Protected in the layouts.
 * These only decide which screens exist in navigation. Data access is enforced by RLS.
 */
export const guards = {
  /** (auth) screens: anyone not signed in (guests can still open login / join). */
  authScreens: (s: AuthStatus) => s === 'signedOut' || s === 'guest',
  /** (app) customer area: guests and signed-in customers. Staff stay in (admin). */
  customerArea: (s: AuthStatus, isStaff: boolean) =>
    (s === 'guest' || s === 'signedIn') && !isStaff,
  /** Customer screens that need an account (cart, consign, support, ...). */
  signedIn: (s: AuthStatus) => s === 'signedIn',
  /** (admin) group: staff only (profiles.role = 'staff'). */
  staff: (s: AuthStatus, isStaff: boolean) => s === 'signedIn' && isStaff,
};
