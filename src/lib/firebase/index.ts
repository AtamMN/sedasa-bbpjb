/**
 * Firebase Module Index
 * Re-exports all Firebase configurations for easy imports
 */

// Public Firebase (Events, Twibbon, Archives)
export {
  publicApp,
  publicDb,
  publicStorage,
} from './config-public';

// Secure Firebase (Finance, Users, Internship)
export {
  secureApp,
  secureDb,
  secureStorage,
  secureAuth,
} from './config-secure';
