import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// Custom lightweight JWT decoding function for SSR safety
function parseJwt(token: string | null) {
  if (!token) return null
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (e) {
    console.error('Failed to parse JWT payload', e)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<any>(null)
  const accessToken = ref<string | null>(useCookie<string | null>('access_token').value || null)
  const refreshToken = ref<string | null>(useCookie<string | null>('refresh_token').value || null)
  const rememberMe = ref<boolean>(useCookie<boolean>('remember_me').value || false)
  const isLoading = ref(false)
  const profileLoading = ref(false)

  const decodedUser = computed(() => parseJwt(accessToken.value))
  const isAuthenticated = computed(() => !!accessToken.value)

  function setTokens(access: string, refresh: string) {
    accessToken.value = access
    refreshToken.value = refresh
    useCookie<string | null>('access_token', { maxAge: 60 * 60 * 24 * 7 }).value = access
    useCookie<string | null>('refresh_token', { maxAge: 60 * 60 * 24 * 30 }).value = refresh
  }

  function clearTokens() {
    accessToken.value = null
    refreshToken.value = null
    useCookie<string | null>('access_token').value = null
    useCookie<string | null>('refresh_token').value = null
    user.value = null
  }

  async function login(credentials: any) {
    isLoading.value = true
    try {
      // Direct post via Axios client in utils
      const response = await api.post('/auth/login', credentials)
      const data = response.data

      user.value = data.user
      rememberMe.value = credentials.remember || false
      useCookie<boolean>('remember_me', { maxAge: 60 * 60 * 24 * 30 }).value = credentials.remember || false

      setTokens(data.accessToken, data.refreshToken)
      return data
    } catch (error) {
      clearTokens()
      throw error
    } finally {
      isLoading.value = false
    }
  }

  async function refreshAuthToken() {
    if (!refreshToken.value) throw new Error('No refresh token available')
    try {
      const response = await api.post('/auth/refresh-token', { refreshToken: refreshToken.value })
      const data = response.data
      setTokens(data.accessToken, data.refreshToken)
      return data
    } catch (error) {
      clearTokens()
      throw error
    }
  }

  async function register(data: any) {
    isLoading.value = true
    try {
      const response = await api.post('/auth/register', data)
      return response.data
    } finally {
      isLoading.value = false
    }
  }

  async function fetchUserProfile() {
    profileLoading.value = true
    try {
      const response = await api.get('/auth/profile')
      user.value = response.data
    } catch (error) {
      console.error('Failed to fetch user profile:', error)
      throw error
    } finally {
      profileLoading.value = false
    }
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.warn('Logout API failed, forcing local logout:', error)
    } finally {
      clearTokens()
    }
  }

  function initializeAuth() {
    const access = useCookie<string | null>('access_token').value
    const refresh = useCookie<string | null>('refresh_token').value
    if (access && refresh) {
      accessToken.value = access
      refreshToken.value = refresh

      const decoded = decodedUser.value
      if (decoded) {
        const now = Date.now() / 1000
        if (decoded.exp < now) {
          if (rememberMe.value) {
            refreshAuthToken().catch(err => {
              console.warn('Auto refresh failed on init:', err)
              clearTokens()
            })
          } else {
            clearTokens()
          }
        } else {
          // Token is still valid, fetch profile to ensure data consistency
          fetchUserProfile().catch(() => {})
        }
      }
    }
  }

  return {
    user,
    accessToken,
    refreshToken,
    rememberMe,
    isLoading,
    profileLoading,
    decodedUser,
    isAuthenticated,
    login,
    register,
    logout,
    refreshAuthToken,
    fetchUserProfile,
    initializeAuth,
    setTokens,
    clearTokens
  }
})
