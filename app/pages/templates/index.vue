<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Template {
  _id: string
  id?: string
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
  createdAt?: string
}

const templates = ref<Template[]>([])
const isLoading = ref(false)
const searchQuery = ref('')
const selectedCategory = ref('all')
const error = ref<string | null>(null)

const categories = [
  { label: 'All Categories', value: 'all' },
  { label: 'Utility', value: 'UTILITY' },
  { label: 'Marketing', value: 'MARKETING' },
  { label: 'Authentication', value: 'AUTHENTICATION' }
]

const filteredTemplates = computed(() => {
  let result = templates.value
  if (selectedCategory.value !== 'all') {
    result = result.filter(t => t.category === selectedCategory.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(t => t.name?.toLowerCase().includes(q))
  }
  return result
})

const getBodyPreview = (t: Template) => {
  const body = t.bodyText?.find(c => c.type === 'BODY')
  return body?.text || 'No body text'
}

const fetchTemplates = async () => {
  isLoading.value = true
  error.value = null
  try {
    const res = await api.get('/waba/templates', { params: { page: 1, limit: 100 } })
    templates.value = res.data?.data?.data || res.data?.data || res.data?.templates || []
  } catch (err) {
    console.warn('Could not load templates, loading fallback mock templates.', err)
    templates.value = [
      {
        _id: '1',
        name: 'otp_verification',
        status: 'APPROVED',
        category: 'UTILITY',
        language: 'en',
        bodyText: [
          { type: 'BODY', text: 'Your OTP verification code is {{1}}. Do not share this code with anyone for your account security.' }
        ]
      },
      {
        _id: '2',
        name: 'promo_ramadan_flash',
        status: 'APPROVED',
        category: 'MARKETING',
        language: 'id',
        bodyText: [
          { type: 'HEADER', format: 'IMAGE', text: '' },
          { type: 'BODY', text: 'Hello {{1}}! Ramadan Flash Sale is back! Up to 70% off specifically for your selected products. Click the button below to shop.' },
          { type: 'FOOTER', text: 'T&C Apply' },
          { type: 'BUTTONS', buttons: [{ text: 'Shop Now', type: 'QUICK_REPLY' }] }
        ]
      },
      {
        _id: '3',
        name: 'auth_verification_code',
        status: 'APPROVED',
        category: 'AUTHENTICATION',
        language: 'en',
        bodyText: [
          { type: 'BODY', text: '{{1}} is your authentication code. It expires in 10 minutes.' },
          { type: 'BUTTONS', buttons: [{ text: 'Copy Code', type: 'COPY_CODE' }] }
        ]
      }
    ]
  } finally {
    isLoading.value = false
  }
}

const isSyncing = ref(false)
const syncFromMeta = async () => {
  isSyncing.value = true
  try {
    const wabaRes = await api.get('/waba/accounts')
    const accounts = wabaRes.data?.data?.data || wabaRes.data?.data || []
    const wabaId = accounts[0]?.id || accounts[0]?._id
    if (wabaId) {
      await api.post('/waba/templates/sync', null, { params: { wabaId } })
    }
    await fetchTemplates()
  } catch (err) {
    console.warn('Sync failed:', err)
  } finally {
    isSyncing.value = false
  }
}

onMounted(() => fetchTemplates())
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          HSM Templates
        </h2>
        <p class="text-xs text-muted-foreground">Manage WhatsApp Business (HSM) templates approved by Meta.</p>
      </div>
      <div class="flex gap-2 self-start sm:self-auto">
        <NuxtLink 
          to="/templates/create" 
          class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10 flex items-center gap-1.5"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" /></svg>
          Create Template
        </NuxtLink>
        <button 
          @click="syncFromMeta" 
          :disabled="isSyncing"
          class="px-4 py-2 bg-muted/40 hover:bg-muted/65 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          <svg class="w-4 h-4" :class="{'animate-spin': isSyncing}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18" /></svg>
          {{ isSyncing ? 'Syncing...' : 'Sync from Meta' }}
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      <div class="relative flex-1">
        <input v-model="searchQuery" type="text" placeholder="Search templates by name..." class="w-full glass-input pl-9 pr-4 py-2 text-xs text-foreground bg-transparent" />
        <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>
      <div class="flex gap-2">
        <button
          v-for="cat in categories" :key="cat.value"
          @click="selectedCategory = cat.value"
          class="px-3 py-1.5 text-[10px] font-semibold rounded-full border transition-all whitespace-nowrap"
          :class="[selectedCategory === cat.value ? 'bg-primary border-primary text-white' : 'border-border text-muted-foreground hover:border-muted']"
        >{{ cat.label }}</button>
      </div>
    </div>

    <!-- Grid List -->
    <div v-if="isLoading" class="p-12 text-center text-xs text-muted-foreground">Loading templates...</div>
    <div v-else-if="filteredTemplates.length === 0" class="p-12 text-center text-xs text-muted-foreground">No templates found.</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div 
        v-for="t in filteredTemplates" 
        :key="t._id" 
        class="glass-panel p-5 rounded-2xl hover:border-primary/40 transition-all duration-350 cursor-pointer flex flex-col gap-4 relative group"
        @click="navigateTo(`/templates/${t._id || t.id}`)"
      >
        <div class="flex justify-between items-start">
          <span class="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {{ t.status }}
          </span>
          <span class="text-[9px] text-muted-foreground font-mono bg-muted/20 px-2 py-0.5 rounded border border-border/40">
            {{ t.category }}
          </span>
        </div>
        <div>
          <h4 class="text-xs font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
            {{ t.name }}
            <span class="text-[9px] font-mono text-muted-foreground font-normal">({{ t.language }})</span>
          </h4>
          <p class="text-[11px] text-muted-foreground font-mono bg-muted/40 dark:bg-slate-900 p-2.5 rounded-lg mt-2 line-clamp-3">
            {{ getBodyPreview(t) }}
          </p>
        </div>
        <div class="flex justify-between items-center text-[10px] text-primary font-bold mt-auto pt-2">
          <span>View Details & Preview</span>
          <svg class="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" /></svg>
        </div>
      </div>
    </div>
  </div>
</template>
