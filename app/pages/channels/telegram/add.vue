<script setup lang="ts">
import { ref, reactive } from 'vue'

const router = useRouter()

const formData = reactive({
  name: '',
  token: '',
  username: '',
  description: ''
})

const isSubmitting = ref(false)
const showSuccessModal = ref(false)

const handleSave = () => {
  if (!formData.name || !formData.token) {
    alert('Please fill in Bot Name and Bot Token.')
    return
  }
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    showSuccessModal.value = true
  }, 1000)
}

const finishCreation = () => {
  showSuccessModal.value = false
  router.push('/channels/telegram')
}
</script>

<template>
  <div class="space-y-6 max-w-3xl mx-auto pb-12">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Connect Telegram Bot</h2>
        <p class="text-xs text-muted-foreground">Integrate your Telegram bot using the HTTP API token from BotFather.</p>
      </div>
    </div>

    <!-- Form Panel -->
    <div class="glass-panel p-6 rounded-2xl space-y-6">
      
      <!-- Basic Details -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          1. Bot Identity
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Bot Name *</label>
            <input v-model="formData.name" type="text" placeholder="e.g. CS Support Bot" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Bot Username (Optional)</label>
            <div class="relative">
              <span class="absolute left-3 top-2.5 text-xs text-muted-foreground">@</span>
              <input v-model="formData.username" type="text" placeholder="e.g. company_support_bot" class="w-full glass-input pl-7 pr-3 py-2 text-xs text-foreground bg-transparent" />
            </div>
          </div>
        </div>
      </div>

      <!-- Token Config -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          2. API Credentials
        </h3>
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-muted-foreground uppercase">Telegram Bot Token *</label>
          <input v-model="formData.token" type="password" placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" />
          <span class="text-[9px] text-muted-foreground block">Obtain this token from @BotFather inside the Telegram app.</span>
        </div>
      </div>

      <!-- Description -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
          3. Additional Info
        </h3>
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-muted-foreground uppercase">Description / Internal Notes</label>
          <textarea v-model="formData.description" placeholder="Brief note about what this bot handles..." rows="3" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"></textarea>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-border">
        <button 
          @click="handleSave"
          :disabled="isSubmitting"
          class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/20 flex items-center gap-1.5"
        >
          <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Connect Bot
        </button>
        <button 
          @click="router.back()"
          class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-xl transition-all"
        >
          Cancel
        </button>
      </div>

    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="glass-panel max-w-sm w-full p-6 rounded-2xl text-center space-y-4">
        <div class="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h3 class="text-sm font-bold text-foreground">Bot Connected</h3>
          <p class="text-xs text-muted-foreground mt-1">Your Telegram bot has been registered and connected successfully.</p>
        </div>
        <button @click="finishCreation" class="w-full py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Back to Telegram List
        </button>
      </div>
    </div>
  </div>
</template>
