import { lazyWithPreload } from '../utils/lazyWithPreload';

// Lazy routes (App)
export const Profile = lazyWithPreload(() => import('./Profile/Profile'));
export const TestPage = lazyWithPreload(() => import('./TestPage/TestPage'));
export const Terms = lazyWithPreload(() => import('./Terms/Terms'));
export const OAuthCallback = lazyWithPreload(() => import('./OAuthCallback/OAuthCallback'));
