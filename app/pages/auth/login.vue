<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false // Disable default sidebar layout for auth pages
})

const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const errorMessage = ref('')
const isPasswordVisible = ref(false)

const authStore = useAuthStore()

const handleLogin = async () => {
  errorMessage.value = ''
  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter your email and password.'
    return
  }

  try {
    await authStore.login({
      username: email.value,
      password: password.value,
      remember: rememberMe.value
    })
    navigateTo('/dashboard')
  } catch (error: any) {
    console.error('Login error:', error)
    errorMessage.value = error.response?.data?.message || 'Login failed. Please check your email and password.'
  }
}
</script>

<template>
  <div class="min-h-screen flex bg-slate-50 dark:bg-slate-950 relative overflow-hidden font-sans">
    <!-- Brand Logo absolute positioned top-left -->
    <NuxtLink to="/" class="absolute top-6 left-6 z-50 flex items-center gap-3 cursor-pointer select-none">
      <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
        <span class="font-extrabold text-white text-base">G</span>
      </div>
      <span class="font-bold text-lg text-slate-800 md:text-white dark:text-white tracking-tight">Grahacom Omnichannels</span>
    </NuxtLink>

    <!-- Left column: Tech Illustration (md="8") -->
    <div class="hidden md:flex md:w-8/12 bg-gradient-to-br from-blue-700 via-indigo-850 to-indigo-950 items-center justify-center p-12 lg:p-20 relative h-screen w-full text-white text-left select-none">
      <!-- Glow decoration elements -->
      <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-white/5 blur-[100px] pointer-events-none"></div>
      <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-white/5 blur-[100px] pointer-events-none"></div>

      <div class="max-w-lg w-full flex flex-col z-10">
        <!-- Semi-transparent icon circle -->
        <div class="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-8 border border-white/10 shadow-lg backdrop-blur-sm">
          <svg class="w-8 h-8 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        </div>

        <!-- Heading -->
        <h1 class="text-4xl lg:text-5xl font-black tracking-tight text-white mb-6 leading-tight select-none">
          Unified Chat,<br />
          Seamless Connections.
        </h1>

        <!-- Subtitle -->
        <p class="text-sm lg:text-base text-white/85 leading-relaxed mb-10 max-w-md select-none">
          Empower your team with real-time customer engagement and automated workflows. Unify all communication channels into a single dashboard.
        </p>

        <!-- Stats row -->
        <div class="flex gap-4">
          <!-- Stat 1 -->
          <div class="px-5 py-3 rounded-xl bg-white/10 border border-white/10 flex flex-col justify-center min-w-[110px] backdrop-blur-sm shadow-md">
            <span class="text-xl font-extrabold text-white">99.9%</span>
            <span class="text-[9px] uppercase font-bold tracking-wider text-white/60 mt-0.5">Uptime SLA</span>
          </div>
          <!-- Stat 2 -->
          <div class="px-5 py-3 rounded-xl bg-white/10 border border-white/10 flex flex-col justify-center min-w-[110px] backdrop-blur-sm shadow-md">
            <span class="text-xl font-extrabold text-white">24/7</span>
            <span class="text-[9px] uppercase font-bold tracking-wider text-white/60 mt-0.5">Auto Support</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right column: Credentials Login Form (md="4") -->
    <div class="w-full md:w-4/12 flex items-center justify-center px-6 py-12 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 relative h-screen overflow-y-auto">
      <!-- Subtle glow decoration on right side -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none"></div>

      <div class="w-full max-w-[420px] mx-auto space-y-6 relative z-10 text-left">
        <!-- Form Header -->
        <div class="space-y-2">
          <h2 class="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
            Welcome Back
          </h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            Please enter your credentials to continue
          </p>
        </div>

        <!-- Error Alert -->
        <div v-if="errorMessage" class="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-250 text-xs rounded-xl flex items-start gap-2.5">
          <svg class="w-4.5 h-4.5 flex-shrink-0 text-rose-500 dark:text-rose-450 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div class="flex-1">
            <div class="font-bold">Login Failed</div>
            <div class="text-[11px] opacity-90 mt-0.5">{{ errorMessage }}</div>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email or Username</label>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-550">
                <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </span>
              <input 
                v-model="email"
                type="text" 
                placeholder="Enter your username"
                class="w-full bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800 dark:text-slate-100"
                autocomplete="username"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between items-center">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
              <a href="#" class="text-xs text-primary hover:underline font-semibold">Forgot Password?</a>
            </div>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-555">
                <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </span>
              <input 
                v-model="password"
                :type="isPasswordVisible ? 'text' : 'password'" 
                placeholder="Enter your password"
                class="w-full bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800 dark:text-slate-100"
                autocomplete="current-password"
              />
              <button 
                type="button"
                @click="isPasswordVisible = !isPasswordVisible"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <!-- Eye Icon -->
                <svg v-if="isPasswordVisible" class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.893 7.893L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
                <!-- Eye Off Icon -->
                <svg v-else class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Remember me checkbox -->
          <div class="flex items-center pt-1">
            <label class="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-500 dark:text-slate-400 select-none">
              <input 
                v-model="rememberMe"
                type="checkbox"
                class="w-4 h-4 rounded border-slate-300 dark:border-slate-800 bg-transparent text-primary focus:ring-primary/20"
              />
              Remember me
            </label>
          </div>

          <button 
            type="submit"
            :disabled="authStore.isLoading"
            class="w-full mt-2 py-3 bg-primary hover:bg-opacity-95 text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
          >
            <span v-if="authStore.isLoading" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            <span>{{ authStore.isLoading ? 'Signing In...' : 'Sign In' }}</span>
          </button>
        </form>

        <div class="text-center text-xs text-slate-500 dark:text-slate-400 pt-3 flex items-center justify-center gap-1.5 border-t border-slate-100 dark:border-slate-800">
          <span>New on our platform?</span>
          <NuxtLink to="/auth/register" class="text-primary hover:underline font-bold">Create an account</NuxtLink>
        </div>

        <div class="text-center text-[11px] text-slate-400 dark:text-slate-500 pt-2 select-none">
          &copy; 2026 Grahacom Omnichannels. All rights reserved.
        </div>
      </div>
    </div>
  </div>
</template>
