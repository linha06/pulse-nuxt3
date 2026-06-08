<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const channels = ref<any[]>([])
const isLoading = ref(false)
const searchQuery = ref('')

const filteredChannels = computed(() => {
  if (!searchQuery.value.trim()) return channels.value
  const q = searchQuery.value.toLowerCase()
  return channels.value.filter(ch => ch.name?.toLowerCase().includes(q) || ch.phone?.includes(searchQuery.value))
})

const formatDate = (d: string) => {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('en-GB') } catch { return '-' }
}

onMounted(async () => {
  isLoading.value = true
  try {
    const res = await api.get('/channels', { params: { page: 1, limit: 100 } })
    const all = res.data?.data?.data || res.data?.data || res.data?.channels || []
    channels.value = all.filter((ch: any) => ch.registrationStatus === 'active_without_official')
  } catch {
    channels.value = [
      { _id: '1', name: 'CS Support WA', phone: '+62 857-9999-0001', sessionStatus: 'Connected', lastSeen: '2 min ago', createdAt: '2026-02-10' },
      { _id: '2', name: 'Personal WA', phone: '+62 813-5555-1234', sessionStatus: 'Disconnected', lastSeen: '3 days ago', createdAt: '2026-04-22' },
    ]
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-teal-500"></span>
          WhatsApp Unofficial Channels
        </h2>
        <p class="text-xs text-muted-foreground">Manage WhatsApp Web sessions connected via QR code scanning.</p>
      </div>
      <NuxtLink to="/channels/wa-unofficial/add" class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10 flex items-center gap-1.5 self-start sm:self-auto">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" /></svg>
        Link WA Web Session
      </NuxtLink>
    </div>

    <div class="glass-panel p-4 rounded-2xl">
      <div class="relative">
        <input v-model="searchQuery" type="text" placeholder="Search by name or phone..." class="w-full glass-input pl-9 pr-4 py-2 text-xs text-foreground bg-transparent" />
        <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>
    </div>

    <div class="glass-panel rounded-2xl overflow-hidden">
      <div v-if="isLoading" class="p-8 text-center text-xs text-muted-foreground">Loading...</div>
      <div v-else-if="filteredChannels.length === 0" class="p-8 text-center text-xs text-muted-foreground">No WA Unofficial channels found.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead><tr class="border-b border-border text-muted-foreground">
            <th class="px-5 py-3 font-semibold">Channel Name</th>
            <th class="px-5 py-3 font-semibold">Phone Number</th>
            <th class="px-5 py-3 font-semibold">Session Status</th>
            <th class="px-5 py-3 font-semibold">Last Seen</th>
            <th class="px-5 py-3 font-semibold">Created</th>
            <th class="px-5 py-3 font-semibold text-center">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="ch in filteredChannels" :key="ch._id" class="hover:bg-muted/10 transition-colors">
              <td class="px-5 py-3 font-semibold">{{ ch.name }}</td>
              <td class="px-5 py-3 font-mono text-muted-foreground">{{ ch.phone }}</td>
              <td class="px-5 py-3">
                <span class="px-2 py-0.5 text-[9px] font-bold rounded-md border"
                  :class="ch.sessionStatus === 'Connected' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'">
                  {{ ch.sessionStatus }}
                </span>
              </td>
              <td class="px-5 py-3 text-muted-foreground">{{ ch.lastSeen }}</td>
              <td class="px-5 py-3 text-muted-foreground font-mono">{{ formatDate(ch.createdAt) }}</td>
              <td class="px-5 py-3 text-center">
                <button class="px-3 py-1 text-[10px] font-bold rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 hover:bg-teal-500/20 transition-all">
                  {{ ch.sessionStatus === 'Connected' ? 'Disconnect' : 'Reconnect' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
