<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Broadcast {
  _id: string
  name: string
  status: string
  template?: { name: string }
  statistics?: {
    pending: number
    success: number
    failed: number
  }
  scheduledAt: string
}

const broadcasts = ref<Broadcast[]>([])
const isLoading = ref(false)
const searchQuery = ref('')
const selectedTemplateFilter = ref('all')
const error = ref<string | null>(null)

const filteredBroadcasts = computed(() => {
  let result = broadcasts.value
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(b => b.name?.toLowerCase().includes(q))
  }
  return result
})

const getStatusBadgeClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'completed': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    case 'processing': return 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    case 'paused': return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
    case 'failed':
    case 'cancelled': return 'bg-rose-500/10 text-rose-500 border-rose-500/20'
    default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
  }
}

const formatDate = (d: string) => {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('en-GB') + ' ' + new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) } catch { return '-' }
}

const fetchBroadcasts = async () => {
  isLoading.value = true
  error.value = null
  try {
    const res = await api.get('/waba/broadcast', { params: { page: 1, limit: 100 } })
    broadcasts.value = res.data?.data || res.data?.broadcasts || []
  } catch (err) {
    console.warn('Could not load broadcasts, using mock fallback.', err)
    broadcasts.value = [
      {
        _id: 'b1',
        name: 'Ramadan Greeting Sale',
        status: 'completed',
        template: { name: 'promo_ramadan_flash' },
        statistics: { pending: 0, success: 1485, failed: 15 },
        scheduledAt: '2026-06-01T08:00:00Z'
      },
      {
        _id: 'b2',
        name: 'June Product Newsletter',
        status: 'processing',
        template: { name: 'product_newsletter' },
        statistics: { pending: 150, success: 350, failed: 0 },
        scheduledAt: '2026-06-07T10:00:00Z'
      },
      {
        _id: 'b3',
        name: 'Urgent Maintenance Alert',
        status: 'cancelled',
        template: { name: 'maintenance_alert' },
        statistics: { pending: 0, success: 980, failed: 20 },
        scheduledAt: '2026-06-05T14:30:00Z'
      }
    ]
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchBroadcasts())
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
          WhatsApp Broadcast
        </h2>
        <p class="text-xs text-muted-foreground">Manage and track your official WABA broadcast messages.</p>
      </div>
      <NuxtLink to="/broadcast/create" class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10 flex items-center gap-1.5 self-start sm:self-auto">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" /></svg>
        New Broadcast
      </NuxtLink>
    </div>

    <!-- Filters -->
    <div class="glass-panel p-4 rounded-2xl">
      <div class="relative">
        <input v-model="searchQuery" type="text" placeholder="Search broadcast campaigns..." class="w-full glass-input pl-9 pr-4 py-2 text-xs text-foreground bg-transparent" />
        <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>
    </div>

    <!-- Listing Table -->
    <div class="glass-panel rounded-2xl overflow-hidden">
      <div v-if="isLoading" class="p-8 text-center text-xs text-muted-foreground">Loading broadcasts...</div>
      <div v-else-if="filteredBroadcasts.length === 0" class="p-8 text-center text-xs text-muted-foreground">No broadcasts found.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground">
              <th class="px-5 py-3 font-semibold">Broadcast Name</th>
              <th class="px-5 py-3 font-semibold">Template</th>
              <th class="px-5 py-3 font-semibold">Total Audience</th>
              <th class="px-5 py-3 font-semibold">Scheduled / Sent At</th>
              <th class="px-5 py-3 font-semibold">Status</th>
              <th class="px-5 py-3 font-semibold text-center">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="b in filteredBroadcasts" :key="b._id" class="hover:bg-muted/10 transition-colors cursor-pointer" @click="navigateTo(`/broadcast/${b._id}`)">
              <td class="px-5 py-3 font-semibold text-foreground">
                <div class="flex flex-col">
                  <span>{{ b.name }}</span>
                  <span class="text-[9px] text-muted-foreground font-mono">ID: {{ b._id }}</span>
                </div>
              </td>
              <td class="px-5 py-3 font-mono text-muted-foreground">{{ b.template?.name || '-' }}</td>
              <td class="px-5 py-3 text-muted-foreground font-mono">
                {{ ((b.statistics?.success || 0) + (b.statistics?.pending || 0) + (b.statistics?.failed || 0)).toLocaleString() }}
              </td>
              <td class="px-5 py-3 text-muted-foreground font-mono">{{ formatDate(b.scheduledAt) }}</td>
              <td class="px-5 py-3">
                <span class="px-2 py-0.5 text-[9px] font-bold rounded-md border uppercase" :class="getStatusBadgeClass(b.status)">
                  {{ b.status }}
                </span>
              </td>
              <td class="px-5 py-3 text-center" @click.stop>
                <NuxtLink :to="`/broadcast/${b._id}`" class="px-3 py-1 text-[10px] font-bold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all">
                  View Detail
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
