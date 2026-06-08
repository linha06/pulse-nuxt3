<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Campaign {
  _id: string
  id?: string
  name: string
  code: string
  expiredAt: string
  status: boolean
  createdAt: string
  createdBy?: { name: string } | string
}

const campaigns = ref<Campaign[]>([])
const isLoading = ref(false)
const searchQuery = ref('')
const error = ref<string | null>(null)

const filteredCampaigns = computed(() => {
  if (!searchQuery.value.trim()) return campaigns.value
  const q = searchQuery.value.toLowerCase()
  return campaigns.value.filter(c => 
    c.name?.toLowerCase().includes(q) || 
    c.code?.toLowerCase().includes(q)
  )
})

const formatDate = (d: string) => {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('en-GB') } catch { return '-' }
}

const fetchCampaigns = async () => {
  isLoading.value = true
  error.value = null
  try {
    const res = await api.get('/campaigns', { params: { page: 1, limit: 100 } })
    campaigns.value = res.data?.data?.data || res.data?.data || res.data?.campaigns || []
  } catch (err) {
    console.warn('Could not load campaigns, loading fallback mock data.', err)
    // Fallback mock data
    campaigns.value = [
      { _id: '1', id: '1', name: 'Ramadan Promo Flash Sale', code: 'RAMADAN-2026', expiredAt: '2026-06-30T17:00:00Z', status: true, createdAt: '2026-06-01T08:00:00Z', createdBy: 'Admin' },
      { _id: '2', id: '2', name: 'Follow Up Abandoned Cart', code: 'ABANDONED-CART', expiredAt: '2026-07-15T17:00:00Z', status: true, createdAt: '2026-06-06T10:30:00Z', createdBy: 'Admin' },
      { _id: '3', id: '3', name: 'Product Launch Announcement', code: 'LAUNCH-XYZ', expiredAt: '2026-06-10T17:00:00Z', status: false, createdAt: '2026-05-28T09:15:00Z', createdBy: 'Support Team' }
    ]
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchCampaigns())
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
          Campaign Management
        </h2>
        <p class="text-sm text-muted-foreground">Create and manage your WhatsApp broadcast blast campaigns.</p>
      </div>
      <NuxtLink to="/campaigns/create" class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10 flex items-center gap-1.5 self-start sm:self-auto">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" /></svg>
        Create New Campaign
      </NuxtLink>
    </div>

    <!-- Filters -->
    <div class="glass-panel p-4 rounded-2xl">
      <div class="relative">
        <input v-model="searchQuery" type="text" placeholder="Search campaigns by name or code..." class="w-full glass-input pl-9 pr-4 py-2.5 text-sm text-foreground bg-transparent" />
        <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>
    </div>

    <!-- Table -->
    <div class="glass-panel rounded-2xl overflow-hidden">
      <div v-if="isLoading" class="p-8 text-center text-sm text-muted-foreground">Loading campaigns...</div>
      <div v-else-if="filteredCampaigns.length === 0" class="p-8 text-center text-sm text-muted-foreground">No campaigns found.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground bg-muted/5">
              <th class="px-5 py-3.5 font-semibold">Campaign Name</th>
              <th class="px-5 py-3.5 font-semibold">Code</th>
              <th class="px-5 py-3.5 font-semibold">Expired At</th>
              <th class="px-5 py-3.5 font-semibold">Status</th>
              <th class="px-5 py-3.5 font-semibold">Created</th>
              <th class="px-5 py-3.5 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="c in filteredCampaigns" :key="c._id" class="hover:bg-muted/10 transition-colors cursor-pointer" @click="navigateTo(`/campaigns/${c._id || c.id}`)">
              <td class="px-5 py-3.5 font-semibold text-foreground">{{ c.name }}</td>
              <td class="px-5 py-3.5 font-mono text-muted-foreground">{{ c.code }}</td>
              <td class="px-5 py-3.5 text-muted-foreground">{{ formatDate(c.expiredAt) }}</td>
              <td class="px-5 py-3.5">
                <span class="px-2 py-0.5 text-xs font-bold rounded-md border"
                  :class="c.status ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'">
                  {{ c.status ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-5 py-3.5 text-muted-foreground font-mono">{{ formatDate(c.createdAt) }}</td>
              <td class="px-5 py-3.5 text-center" @click.stop>
                <NuxtLink :to="`/campaigns/${c._id || c.id}`" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all">
                  View Details
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
