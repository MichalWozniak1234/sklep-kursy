export const routes = {
  home: '/',
  shop: '/shop',
  cart: '/cart',
  myCourses: '/my-courses',
  schedule: '/schedule',
  profile: '/profile',
  tasks: '/tasks',
  grades: '/grades',
  notifications: '/notifications',
  news: '/news',
  studyPlans: '/study-plans',
  lecturer: '/lecturer',
  tests: '/tests',
  announcements: '/announcements',
} as const;

function normalizePath(pathname: string) {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function isShopContext(pathname: string) {
  const path = normalizePath(pathname);
  return path === '/shop' || path === '/cart' || path.startsWith('/course/');
}

const TAB_ROOTS = new Set<string>([
  routes.home,
  routes.shop,
  routes.cart,
  routes.myCourses,
  routes.schedule,
  routes.profile,
]);

export function isTabRootPath(pathname: string) {
  return TAB_ROOTS.has(normalizePath(pathname));
}
