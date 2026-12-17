import { lazyWithPreload } from '../utils/lazyWithPreload'

// страницы, которые грузятся отдельно от главной; ссылки на них зовут preload заранее
export const Profile = lazyWithPreload(() => import('./Profile/Profile'))
export const TestPage = lazyWithPreload(() => import('./TestPage/TestPage'))
export const NotFound = lazyWithPreload(() => import('./NotFound/NotFound'))
export const Terms = lazyWithPreload(() => import('./Terms/Terms'))
export const OAuthCallback = lazyWithPreload(() => import('./OAuthCallback/OAuthCallback'))
