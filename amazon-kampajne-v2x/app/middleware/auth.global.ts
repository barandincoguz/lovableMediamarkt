// middleware/auth.global.ts

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore();

  const authPages = ['/login', '/register'];
  const isAuthPage = authPages.includes(to.path);
  const isPanel = to.path.startsWith('/panel') ?? null;

  if (isAuthPage || isPanel && !auth.user) await auth.checkUser();

  if (!auth.user && to.path.startsWith('/panel')) {
    return navigateTo('/login');
  }

  if (auth.user && isAuthPage) {
    return navigateTo('/panel');
  }
});
