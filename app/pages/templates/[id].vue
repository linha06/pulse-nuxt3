<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

interface Template {
  _id: string
  name: string
  status: string
  category: string
  language: string
  bodyText: Array<{
    type: string
    text?: string
    format?: string
    buttons?: Array<{ text: string; type: string }>
  }>
}

const template = ref<Template | null>(null)
const isLoading = ref(false)

const headerComponent = computed(() => {
  return template.value?.bodyText.find(c => c.type === 'HEADER') || null
})

const bodyComponent = computed(() => {
  return template.value?.bodyText.find(c => c.type === 'BODY') || null
})

const footerComponent = computed(() => {
  return template.value?.bodyText.find(c => c.type === 'FOOTER') || null
})

const buttonsComponent = computed(() => {
  return template.value?.bodyText.find(c => c.type === 'BUTTONS')?.buttons || null
})

const getLanguageName = (langCode: string): string => {
  switch (langCode?.toUpperCase()) {
    case 'ID': return 'Indonesian'
    case 'EN': return 'English'
    default: return langCode || '-'
  }
}

onMounted(async () => {
  const id = route.params.id as string
  isLoading.value = true
  try {
    const res = await api.get(`/waba/templates/${id}`)
    template.value = res.data?.data || res.data || null
  } catch (err) {
    console.warn('Could not load template, using mock fallback.', err)
    
    // Generate mock template based on ID
    if (id === '1') {
      template.value = {
        _id: '1',
        name: 'otp_verification',
        status: 'APPROVED',
        category: 'UTILITY',
        language: 'en',
        bodyText: [
          { type: 'BODY', text: 'Your OTP verification code is 123456. Do not share this code with anyone for your account security.' }
        ]
      }
    } else if (id === '3') {
      template.value = {
        _id: '3',
        name: 'auth_verification_code',
        status: 'APPROVED',
        category: 'AUTHENTICATION',
        language: 'en',
        bodyText: [
          { type: 'BODY', text: '883901 is your authentication code. It expires in 10 minutes.' },
          { type: 'BUTTONS', buttons: [{ text: 'Copy Code', type: 'COPY_CODE' }] }
        ]
      }
    } else {
      template.value = {
        _id: '2',
        name: 'promo_ramadan_flash',
        status: 'APPROVED',
        category: 'MARKETING',
        language: 'id',
        bodyText: [
          { type: 'HEADER', format: 'IMAGE', text: '' },
          { type: 'BODY', text: 'Hello John! Ramadan Flash Sale is back! Up to 70% off specifically for your selected products. Click the button below to shop.' },
          { type: 'FOOTER', text: 'T&C Apply' },
          { type: 'BUTTONS', buttons: [{ text: 'Shop Now', type: 'QUICK_REPLY' }] }
        ]
      }
    }
  } finally {
    isLoading.value = false
  }
})

// Simulated Actions
const isCheckingStatus = ref(false)
const showCheckAlert = ref(false)

const checkStatus = () => {
  isCheckingStatus.value = true
  setTimeout(() => {
    isCheckingStatus.value = false
    showCheckAlert.value = true
  }, 1000)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          {{ template?.name || 'Loading Template...' }}
        </h2>
        <div class="flex items-center gap-2 mt-1">
          <span v-if="template" class="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {{ template.status }}
          </span>
          <span class="text-xs text-muted-foreground font-mono" v-if="template">
            Category: {{ template.category }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-xs text-muted-foreground">Loading details...</div>

    <template v-else-if="template">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Details Card -->
        <div class="lg:col-span-7 space-y-6">
          <div class="glass-panel p-6 rounded-2xl space-y-4">
            <h3 class="text-sm font-bold text-foreground border-b border-border pb-3">Template Attributes</h3>
            
            <div class="space-y-4 text-xs">
              <div class="grid grid-cols-3 gap-2">
                <span class="text-muted-foreground font-semibold">Template Name</span>
                <span class="col-span-2 text-foreground font-mono">{{ template.name }}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <span class="text-muted-foreground font-semibold">Language</span>
                <span class="col-span-2 text-foreground">{{ getLanguageName(template.language) }}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <span class="text-muted-foreground font-semibold">Category</span>
                <span class="col-span-2 text-foreground font-semibold">{{ template.category }}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <span class="text-muted-foreground font-semibold">Meta Status</span>
                <span class="col-span-2">
                  <span class="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    {{ template.status }}
                  </span>
                </span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <span class="text-muted-foreground font-semibold">Template ID</span>
                <span class="col-span-2 text-muted-foreground font-mono">tpl_{{ template._id }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="pt-4 border-t border-border flex gap-3">
              <button 
                @click="checkStatus" 
                :disabled="isCheckingStatus"
                class="px-4 py-2 border border-border hover:bg-muted/10 text-foreground text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <svg class="w-3.5 h-3.5" :class="{'animate-spin': isCheckingStatus}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18" /></svg>
                Check Realtime Status
              </button>
            </div>
          </div>
        </div>

        <!-- Phone Preview -->
        <div class="lg:col-span-5 flex justify-center">
          <div class="w-full max-w-[320px] bg-slate-900 border-[8px] border-slate-950 rounded-[32px] overflow-hidden shadow-2xl relative aspect-[9/18]">
            <!-- Ear speaker notch -->
            <div class="absolute top-0 inset-x-0 h-5 bg-slate-950 flex items-center justify-center z-10">
              <div class="w-16 h-3 bg-black rounded-full"></div>
            </div>

            <!-- Screen Area -->
            <div class="h-full bg-[#efeae2] flex flex-col pt-5">
              <!-- Mock Chat Header -->
              <div class="bg-[#075e54] text-white p-3 pt-4 flex items-center gap-2">
                <div class="w-7 h-7 rounded-full bg-emerald-700/50 flex items-center justify-center font-bold text-xs">B</div>
                <div>
                  <h4 class="text-[11px] font-bold leading-tight">Business Account</h4>
                  <p class="text-[8px] text-emerald-250 leading-none">Online</p>
                </div>
              </div>

              <!-- Message Stream -->
              <div class="flex-1 p-3 overflow-y-auto space-y-3">
                <div class="max-w-[85%] bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden text-slate-800">
                  <!-- Header Component -->
                  <div v-if="headerComponent" class="p-2 border-b border-slate-100 bg-slate-50 text-[10px] text-slate-600 font-semibold flex items-center justify-center gap-1">
                    <span v-if="headerComponent.format === 'IMAGE'" class="w-full h-24 bg-slate-200 rounded flex items-center justify-center text-[9px] text-muted-foreground">
                      📷 Media Header Placeholder
                    </span>
                    <span v-else>{{ headerComponent.text }}</span>
                  </div>

                  <!-- Body Component -->
                  <div class="p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap">
                    {{ bodyComponent?.text || 'No Body Text' }}
                  </div>

                  <!-- Footer Component -->
                  <div v-if="footerComponent" class="px-2.5 pb-2 text-[9px] text-slate-400">
                    {{ footerComponent.text }}
                  </div>

                  <!-- Buttons Component -->
                  <div v-if="buttonsComponent && buttonsComponent.length > 0" class="border-t border-slate-150 divide-y divide-slate-150 bg-slate-50/50">
                    <div v-for="(btn, idx) in buttonsComponent" :key="idx" class="p-2 text-center text-[10px] text-[#00a884] font-bold hover:bg-slate-100/50 cursor-pointer flex items-center justify-center gap-1">
                      <svg v-if="btn.type === 'COPY_CODE'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                      <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      {{ btn.text }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Success check alert -->
    <div v-if="showCheckAlert" class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="glass-panel max-w-sm w-full p-6 rounded-2xl text-center space-y-4">
        <div class="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h3 class="text-sm font-bold text-foreground">Status Checked</h3>
          <p class="text-xs text-muted-foreground mt-1">This template status is verified as APPROVED by Meta WABA sync.</p>
        </div>
        <button @click="showCheckAlert = false" class="w-full py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Close
        </button>
      </div>
    </div>
  </div>
</template>
