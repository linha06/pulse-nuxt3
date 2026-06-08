<script setup lang="ts">
import { ref, reactive } from 'vue'

const router = useRouter()

const formData = reactive({
  name: '',
  host: '',
  port: 587,
  username: '',
  password: '',
  isSecure: false,
  fromEmail: '',
  fromName: ''
})

const isSubmitting = ref(false)
const showSuccessModal = ref(false)

const handleSave = () => {
  if (!formData.name || !formData.host || !formData.username || !formData.password || !formData.fromEmail) {
    alert('Please fill in Name, SMTP Host, Username, Password, and From Email.')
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
  router.push('/channels/email')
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
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Connect Email Channel</h2>
        <p class="text-xs text-muted-foreground">Configure your SMTP settings to start sending and broadcasting emails.</p>
      </div>
    </div>

    <!-- Form Panel -->
    <div class="glass-panel p-6 rounded-2xl space-y-6">
      
      <!-- Basic Details -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          1. Basic Information
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Channel Name *</label>
            <input v-model="formData.name" type="text" placeholder="e.g. Sales Team Email" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
        </div>
      </div>

      <!-- SMTP Details -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          2. SMTP Configuration
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="md:col-span-2 space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">SMTP Host *</label>
            <input v-model="formData.host" type="text" placeholder="e.g. smtp.gmail.com" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Port *</label>
            <input v-model.number="formData.port" type="number" placeholder="587" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">SMTP Username *</label>
            <input v-model="formData.username" type="text" placeholder="e.g. user@example.com" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">SMTP Password *</label>
            <input v-model="formData.password" type="password" placeholder="********" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-2 pt-4 flex items-center gap-2">
            <input v-model="formData.isSecure" type="checkbox" id="email-secure" class="rounded border-border text-primary focus:ring-primary w-4 h-4" />
            <label for="email-secure" class="text-xs font-semibold text-foreground select-none cursor-pointer">Use Secure Connection (SSL/TLS)</label>
          </div>
        </div>
      </div>

      <!-- Sender Details -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
          <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          3. Sender Details
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">From Email Address *</label>
            <input v-model="formData.fromEmail" type="email" placeholder="e.g. sales@company.com" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">From Name *</label>
            <input v-model="formData.fromName" type="text" placeholder="e.g. CS Support Team" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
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
          Connect Email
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
          <h3 class="text-sm font-bold text-foreground">Email Connected</h3>
          <p class="text-xs text-muted-foreground mt-1">Your email channel has been configured and connected successfully.</p>
        </div>
        <button @click="finishCreation" class="w-full py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Back to Email List
        </button>
      </div>
    </div>
  </div>
</template>
