<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false // Disable default sidebar layout for auth pages
})

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreeTerms = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const authStore = useAuthStore()

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!name.value || !email.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Please fill in all registration details.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Password confirmation does not match.'
    return
  }

  if (!agreeTerms.value) {
    errorMessage.value = 'You must agree to the Terms & Conditions.'
    return
  }

  try {
    await authStore.register({
      name: name.value,
      email: email.value,
      password: password.value
    })
    successMessage.value = 'Registration successful! Redirecting to login page...'
    // Redirect to login page after 2 seconds
    setTimeout(() => {
      navigateTo('/auth/login')
    }, 2000)
  } catch (error: any) {
    console.error('Registration error:', error)
    errorMessage.value = error.response?.data?.message || 'Registration failed. Email might already be registered.'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center relative px-4 overflow-hidden">
    <!-- Glow Orb Backgrounds -->
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/20 blur-[100px] pointer-events-none"></div>
    <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none"></div>
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-slate-900/10 blur-[120px] pointer-events-none"></div>

    <!-- Register Card -->
    <div class="w-full max-w-md glass-panel p-8 rounded-2xl relative z-10 flex flex-col gap-6">
      
      <!-- Brand Logo / Title -->
      <div class="flex flex-col items-center gap-2 text-center">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-xl shadow-primary/30">
          <span class="font-bold text-white text-xl">G</span>
        </div>
        <h2 class="text-2xl font-extrabold tracking-tight text-foreground mt-2">Create Account</h2>
        <p class="text-sm text-muted-foreground">Join Grahacom Omnichannels today</p>
      </div>

      <!-- Alerts -->
      <div v-if="errorMessage" class="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-200 text-sm rounded-xl flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0 text-rose-500 dark:text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span>{{ errorMessage }}</span>
      </div>

      <div v-if="successMessage" class="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-650 dark:text-emerald-200 text-sm rounded-xl flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ successMessage }}</span>
      </div>

      <!-- Register Form -->
      <form @submit.prevent="handleRegister" class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">FullName</label>
          <input 
            v-model="name"
            type="text" 
            placeholder="John Doe"
            class="glass-input px-4 py-3 text-sm text-foreground bg-transparent"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">Email Address</label>
          <input 
            v-model="email"
            type="email" 
            placeholder="john@example.com"
            class="glass-input px-4 py-3 text-sm text-foreground bg-transparent"
            autocomplete="email"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">Password</label>
          <input 
            v-model="password"
            type="password" 
            placeholder="••••••••"
            class="glass-input px-4 py-3 text-sm text-foreground bg-transparent"
            autocomplete="new-password"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">Confirm Password</label>
          <input 
            v-model="confirmPassword"
            type="password" 
            placeholder="••••••••"
            class="glass-input px-4 py-3 text-sm text-foreground bg-transparent"
            autocomplete="new-password"
          />
        </div>

        <!-- Terms Agreement -->
        <div class="flex items-center justify-between mt-1">
          <label class="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground select-none">
            <input 
              v-model="agreeTerms"
              type="checkbox"
              class="w-4 h-4 rounded border-border bg-muted/20 accent-primary text-primary focus:ring-primary/20"
            />
            I agree to the Terms & Conditions
          </label>
        </div>

        <button 
          type="submit"
          :disabled="authStore.isLoading || !!successMessage"
          class="w-full mt-2 py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="authStore.isLoading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ authStore.isLoading ? 'Creating Account...' : 'Create Account' }}</span>
        </button>
      </form>

      <!-- Bottom link -->
      <div class="text-center text-sm text-muted-foreground mt-2">
        Already have an account? 
        <NuxtLink to="/auth/login" class="text-primary hover:underline font-semibold ml-1">Sign in here</NuxtLink>
      </div>

    </div>
  </div>
</template>
