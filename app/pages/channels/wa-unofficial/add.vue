<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'

const router = useRouter()

const formData = reactive({
  name: '',
})

const step = ref<'setup' | 'qr'>('setup')
const qrState = ref<'loading' | 'show' | 'connecting' | 'success'>('loading')
const countdown = ref(60)
let timerId: any = null
let pollId: any = null

const handleNext = () => {
  if (!formData.name.trim()) {
    alert('Please enter a channel name.')
    return
  }
  step.value = 'qr'
  startQrFlow()
}

const startQrFlow = () => {
  qrState.value = 'loading'
  countdown.value = 60
  
  // Simulate fetching QR code from server
  setTimeout(() => {
    qrState.value = 'show'
    
    // Countdown timer for QR expiry
    timerId = setInterval(() => {
      if (countdown.value > 0) {
        countdown.value--
      } else {
        clearInterval(timerId)
        qrState.value = 'loading' // needs refresh
      }
    }, 1000)

    // Simulate scanning after 8 seconds
    pollId = setTimeout(() => {
      qrState.value = 'connecting'
      clearInterval(timerId)
      
      setTimeout(() => {
        qrState.value = 'success'
      }, 2000)
    }, 8000)

  }, 1500)
}

const refreshQr = () => {
  clearSimulators()
  startQrFlow()
}

const clearSimulators = () => {
  if (timerId) clearInterval(timerId)
  if (pollId) clearTimeout(pollId)
}

onUnmounted(() => {
  clearSimulators()
})

const finishConnection = () => {
  router.push('/channels/wa-unofficial')
}
</script>

<template>
  <div class="space-y-6 max-w-2xl mx-auto pb-12">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Link WhatsApp Unofficial</h2>
        <p class="text-xs text-muted-foreground">Scan the QR code with WhatsApp on your phone to link a Web session.</p>
      </div>
    </div>

    <!-- Step 1: Channel Setup -->
    <div v-if="step === 'setup'" class="glass-panel p-6 rounded-2xl space-y-5 text-left">
      <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
        <svg class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        1. Channel Configuration
      </h3>
      
      <div class="space-y-1.5">
        <label class="text-[10px] font-bold text-muted-foreground uppercase">Channel Name *</label>
        <input v-model="formData.name" type="text" placeholder="e.g. Sales Support Web WA" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" />
        <span class="text-[9px] text-muted-foreground block">Give this channel a recognizable name for reference.</span>
      </div>

      <div class="flex gap-3 pt-4 border-t border-border">
        <button 
          @click="handleNext"
          class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/20 flex items-center gap-1.5"
        >
          Generate QR Code
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
        </button>
        <button 
          @click="router.back()"
          class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-xl transition-all"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Step 2: QR Scanner -->
    <div v-else class="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
      
      <!-- Scan Instructions -->
      <div class="md:col-span-7 glass-panel p-6 rounded-2xl flex flex-col justify-between text-left">
        <div class="space-y-4">
          <h3 class="text-sm font-bold text-foreground border-b border-border pb-2">Link with your Phone</h3>
          
          <ol class="space-y-3 text-xs text-foreground">
            <li class="flex gap-2">
              <span class="w-5 h-5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</span>
              <span>Open <b>WhatsApp</b> on your phone.</span>
            </li>
            <li class="flex gap-2">
              <span class="w-5 h-5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</span>
              <span>Tap <b>Menu</b> (Android) or <b>Settings</b> (iPhone).</span>
            </li>
            <li class="flex gap-2">
              <span class="w-5 h-5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold flex items-center justify-center text-[10px] flex-shrink-0">3</span>
              <span>Select <b>Linked Devices</b> and tap <b>Link a Device</b>.</span>
            </li>
            <li class="flex gap-2">
              <span class="w-5 h-5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold flex items-center justify-center text-[10px] flex-shrink-0">4</span>
              <span>Point your phone camera to this screen to scan the QR code.</span>
            </li>
          </ol>
        </div>

        <div class="border-t border-border/60 pt-4 mt-6 flex gap-2">
          <button @click="step = 'setup'" class="px-4 py-2 border border-border text-foreground hover:bg-muted/10 text-xs font-semibold rounded-xl transition-all">
            Back
          </button>
        </div>
      </div>

      <!-- QR Display -->
      <div class="md:col-span-5 glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center">
        <!-- Loading state -->
        <div v-if="qrState === 'loading'" class="h-56 flex flex-col items-center justify-center gap-3">
          <div class="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <span class="text-xs text-muted-foreground">Generating QR code...</span>
        </div>

        <!-- Show QR state -->
        <template v-else-if="qrState === 'show'">
          <div class="p-3 bg-white rounded-xl shadow-md border border-slate-200 relative">
            <!-- Simulated QR code SVG -->
            <svg class="w-44 h-44 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2 2h6v6H2V2zm1 1v4h4V3H3zm12-1h6v6h-6V2zm1 1v4h4V3h-4zM2 16h6v6H2v-6zm1 1v4h4v-4H3zm8-11h2v2h-2V6zm2 2h2v2h-2V8zm-2 2h2v2h-2v-2zm4-6h2v2h-2V4zm2 2h2v2h-2V6zm-6 8h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm0 4h2v2h-2v-2zm-4-8h2v2h-2V6zm2 2h2v2h-2V8zm4-2h2v2h-2V6z" />
            </svg>
          </div>
          <span class="text-[10px] text-muted-foreground mt-4 font-semibold">QR expires in <b class="text-rose-500">{{ countdown }}s</b></span>
          <button @click="refreshQr" class="mt-2 text-[10px] text-primary font-bold hover:underline">Refresh QR Code</button>
        </template>

        <!-- Connecting state -->
        <div v-else-if="qrState === 'connecting'" class="h-56 flex flex-col items-center justify-center gap-3 text-teal-500">
          <svg class="w-10 h-10 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" /></svg>
          <span class="text-xs font-bold">Code Scanned!</span>
          <span class="text-[9px] text-muted-foreground">Syncing session profile details...</span>
        </div>

        <!-- Success state -->
        <div v-else-if="qrState === 'success'" class="h-56 flex flex-col items-center justify-center gap-4">
          <div class="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
          </div>
          <div>
            <h4 class="text-xs font-bold text-foreground">WhatsApp Linked</h4>
            <p class="text-[9px] text-muted-foreground mt-0.5">Session profile linked and synced successfully.</p>
          </div>
          <button @click="finishConnection" class="px-4 py-2 bg-primary text-white text-[10px] font-bold rounded-xl hover:bg-opacity-95 transition-all">
            Finish Setup
          </button>
        </div>
      </div>

    </div>
  </div>
</template>
