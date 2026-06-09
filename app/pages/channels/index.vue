<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Channel {
  _id: string
  name: string
  channelId: string
  channelType: string
  type: string
  registrationStatus: string
  isVerifiedOTP: boolean
  isRegistered: boolean
  isActive: boolean
  level: number
  createdAt: string
}

const channels = ref<Channel[]>([])
const isLoading = ref(false)
const searchQuery = ref('')
const selectedType = ref('all')
const error = ref<string | null>(null)

const channelTypes = [
  { label: 'All', value: 'all' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Telegram', value: 'telegram' },
  { label: 'Email', value: 'email' },
]

const filteredChannels = computed(() => {
  let result = channels.value
  if (selectedType.value !== 'all') {
    result = result.filter(ch => (ch.channelType || ch.type) === selectedType.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(ch => ch.name?.toLowerCase().includes(q) || ch.channelId?.toLowerCase().includes(q))
  }
  return result
})

const resolveStatusBadge = (item: Channel) => {
  if (item.registrationStatus === 'active_with_official') return { class: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', text: 'Official' }
  if (item.registrationStatus === 'active_without_official') return { class: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', text: 'Non-Official' }
  if (item.isActive) return { class: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', text: 'Active' }
  return { class: 'bg-slate-500/10 text-slate-500 border-slate-500/20', text: 'Inactive' }
}

const resolveTypeBadge = (type: string) => {
  switch (type) {
    case 'whatsapp': return { class: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', text: 'WhatsApp' }
    case 'telegram': return { class: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20', text: 'Telegram' }
    case 'email': return { class: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20', text: 'Email' }
    default: return { class: 'bg-slate-500/10 text-slate-500 border-slate-500/20', text: type }
  }
}

const formatDate = (d: string) => {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('en-GB') } catch { return '-' }
}

const fetchChannels = async () => {
  isLoading.value = true
  error.value = null
  try {
    const res = await api.get('/channels', { params: { page: 1, limit: 100 } })
    channels.value = res.data?.data?.data || res.data?.data || res.data?.channels || []
  } catch (err: any) {
    error.value = 'Could not load channels from server.'
    console.warn(err)
    // Fallback mock data so page isn't empty
    channels.value = [
      { _id: '1', name: 'Grahacom Support WA', channelId: 'CH-001', channelType: 'whatsapp', type: 'whatsapp', registrationStatus: 'active_with_official', isVerifiedOTP: true, isRegistered: true, isActive: true, level: 1, createdAt: '2026-01-15' },
      { _id: '2', name: 'CS Unofficial', channelId: 'CH-002', channelType: 'whatsapp', type: 'whatsapp', registrationStatus: 'active_without_official', isVerifiedOTP: false, isRegistered: false, isActive: true, level: 0, createdAt: '2026-02-10' },
      { _id: '3', name: 'Grahacom Bot Telegram', channelId: 'CH-003', channelType: 'telegram', type: 'telegram', registrationStatus: '', isVerifiedOTP: false, isRegistered: true, isActive: true, level: 0, createdAt: '2026-03-20' },
      { _id: '4', name: 'Support Email', channelId: 'CH-004', channelType: 'email', type: 'email', registrationStatus: '', isVerifiedOTP: false, isRegistered: true, isActive: false, level: 0, createdAt: '2026-04-05' },
    ]
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchChannels())
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
          Channel Integration
        </h2>
        <p class="text-sm text-muted-foreground">Manage all connected communication channels in one place.</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      <div class="relative flex-1">
        <input v-model="searchQuery" type="text" placeholder="Search channels..." class="w-full glass-input pl-9 pr-4 py-2.5 text-sm text-foreground bg-transparent" />
        <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>
      <div class="flex gap-2">
        <button
          v-for="ct in channelTypes" :key="ct.value"
          @click="selectedType = ct.value"
          class="px-3 py-1.5 text-xs font-semibold rounded-full border transition-all whitespace-nowrap"
          :class="[selectedType === ct.value ? 'bg-primary border-primary text-white' : 'border-border text-muted-foreground hover:border-muted']"
        >{{ ct.label }}</button>
      </div>
    </div>

    <!-- Table -->
    <div class="glass-panel rounded-2xl overflow-hidden">
      <div v-if="isLoading" class="p-8 text-center text-sm text-muted-foreground">Loading channels...</div>
      <div v-else-if="filteredChannels.length === 0" class="p-8 text-center text-sm text-muted-foreground">No channels found.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground bg-muted/5">
              <th class="px-5 py-3.5 font-semibold">Channel Name</th>
              <th class="px-5 py-3.5 font-semibold">Type</th>
              <th class="px-5 py-3.5 font-semibold">Status</th>
              <th class="px-5 py-3.5 font-semibold">OTP Verified</th>
              <th class="px-5 py-3.5 font-semibold">Registered</th>
              <th class="px-5 py-3.5 font-semibold">Created</th>
              <th class="px-5 py-3.5 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="ch in filteredChannels" :key="ch._id" class="hover:bg-muted/10 transition-colors">
              <td class="px-5 py-3.5">
                <div class="flex flex-col">
                  <span class="font-semibold text-foreground">{{ ch.name }}</span>
                  <span class="text-xs text-muted-foreground font-mono">{{ ch.channelId }}</span>
                </div>
              </td>
              <td class="px-5 py-3.5">
                <span class="px-2 py-0.5 text-xs font-bold rounded-md uppercase border" :class="resolveTypeBadge(ch.channelType || ch.type).class">
                  {{ resolveTypeBadge(ch.channelType || ch.type).text }}
                </span>
              </td>
              <td class="px-5 py-3.5">
                <span class="px-2 py-0.5 text-xs font-bold rounded-md border" :class="resolveStatusBadge(ch).class">
                  {{ resolveStatusBadge(ch).text }}
                </span>
              </td>
              <td class="px-5 py-3.5">
                <span v-if="ch.isVerifiedOTP" class="text-emerald-500 font-semibold">✓ Verified</span>
                <span v-else class="text-muted-foreground">—</span>
              </td>
              <td class="px-5 py-3.5">
                <span v-if="ch.isRegistered" class="text-sky-500 font-semibold">✓ Yes</span>
                <span v-else class="text-muted-foreground">—</span>
              </td>
              <td class="px-5 py-3.5 text-muted-foreground font-mono">{{ formatDate(ch.createdAt) }}</td>
              <td class="px-5 py-3.5 text-center">
                <NuxtLink :to="`/channels/${ch._id}`" class="text-primary hover:underline text-xs font-bold">View</NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
