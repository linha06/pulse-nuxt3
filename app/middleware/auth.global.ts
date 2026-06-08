import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  // Initialize auth state if not initialized (safe in both SSR and client)
  if (import.meta.client && !authStore.user && authStore.accessToken) {
    authStore.initializeAuth()
  }

  const isAuthPage = to.path.startsWith('/auth')
  const isPublicPage = isAuthPage || to.path === '/'

  // Redirect logic
  if (!authStore.isAuthenticated && !isPublicPage) {
    return navigateTo('/auth/login')
  }

  if (authStore.isAuthenticated && isAuthPage) {
    return navigateTo('/dashboard')
  }
})
