import axios from 'axios'

const api = axios.create()

api.interceptors.request.use(
  config => {
    // Dynamically retrieve base URL from runtimeConfig
    const configRuntime = useRuntimeConfig()
    config.baseURL = configRuntime.public.apiBaseUrl as string

    // Dynamically retrieve token from useCookie
    const token = useCookie('access_token').value
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config
    const isLoginRequest = originalRequest.url?.includes('/auth/login')

    if (error.response?.status === 401 && !isLoginRequest && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const authStore = useAuthStore()
        if (authStore.rememberMe) {
          const { accessToken } = await authStore.refreshAuthToken()
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        } else {
          await authStore.logout()
          navigateTo('/auth/login')
        }
      } catch (refreshError) {
        const authStore = useAuthStore()
        await authStore.logout()
        navigateTo('/auth/login')
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  }
)

export default api
