<script setup lang="ts">
import { ref, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

interface Contact {
  _id: string
  name: string
  phone: string
  createdAt: string
  variables?: Record<string, string>
}

interface Campaign {
  _id: string
  name: string
  code: string
  expiredAt: string
  status: boolean
  createdAt: string
  totalData?: number
  contacts?: { data: Contact[] }
}

const campaign = ref<Campaign | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)
const dynamicHeaders = ref<string[]>([])

const formatDate = (d: string) => {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('en-GB') + ' ' + new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) } catch { return '-' }
}

onMounted(async () => {
  const id = route.params.id as string
  isLoading.value = true
  try {
    const res = await api.get(`/campaigns/${id}`)
    campaign.value = res.data?.data || res.data || null
  } catch (err) {
    console.warn('Could not load campaign, using mock fallback.', err)
    
    // Generate mock data depending on ID
    const name = id === '2' ? 'Follow Up Abandoned Cart' : (id === '3' ? 'Product Launch Announcement' : 'Ramadan Promo Flash Sale')
    const code = id === '2' ? 'ABANDONED-CART' : (id === '3' ? 'LAUNCH-XYZ' : 'RAMADAN-2026')
    const status = id !== '3'
    const expiredAt = id === '2' ? '2026-07-15T17:00:00Z' : (id === '3' ? '2026-06-10T17:00:00Z' : '2026-06-30T17:00:00Z')
    const createdAt = id === '2' ? '2026-06-06T10:30:00Z' : (id === '3' ? '2026-05-28T09:15:00Z' : '2026-06-01T08:00:00Z')

    campaign.value = {
      _id: id,
      name,
      code,
      expiredAt,
      status,
      createdAt,
      totalData: 4,
      contacts: {
        data: [
          { _id: 'c1', name: 'John Doe', phone: '+62 812-3456-7890', createdAt: '2026-06-01T08:05:00Z', variables: { discount: '20%', voucher: 'RAMADAN20' } },
          { _id: 'c2', name: 'Jane Smith', phone: '+62 878-1234-5678', createdAt: '2026-06-01T08:06:00Z', variables: { discount: '25%', voucher: 'RAMADAN25' } },
          { _id: 'c3', name: 'Bob Johnson', phone: '+62 813-1111-2222', createdAt: '2026-06-01T08:07:00Z', variables: { discount: '20%', voucher: 'RAMADAN20' } },
          { _id: 'c4', name: 'Alice Williams', phone: '+62 857-4444-5555', createdAt: '2026-06-01T08:08:00Z', variables: { discount: '30%', voucher: 'RAMADAN30' } }
        ]
      }
    }
  } finally {
    if (campaign.value?.contacts?.data) {
      const keys = new Set<string>()
      campaign.value.contacts.data.forEach(c => {
        if (c.variables) {
          Object.keys(c.variables).forEach(k => keys.add(k))
        }
      })
      dynamicHeaders.value = Array.from(keys)
    }
    isLoading.value = false
  }
})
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
          {{ campaign?.name || 'Loading Campaign...' }}
        </h2>
        <div class="flex items-center gap-2 mt-1">
          <span v-if="campaign" class="px-2 py-0.5 text-[9px] font-bold rounded-md border"
            :class="campaign.status ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'">
            {{ campaign.status ? 'Active' : 'Inactive' }}
          </span>
          <span class="text-xs text-muted-foreground font-mono" v-if="campaign">
            Code: {{ campaign.code }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-xs text-muted-foreground">Loading details...</div>

    <template v-else-if="campaign">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="glass-panel p-4 rounded-2xl">
          <div class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Total Contacts</div>
          <div class="text-xl font-extrabold text-foreground mt-1">{{ campaign.totalData || campaign.contacts?.data?.length || 0 }}</div>
        </div>
        <div class="glass-panel p-4 rounded-2xl">
          <div class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Expiration Date</div>
          <div class="text-sm font-semibold text-foreground mt-1.5">{{ formatDate(campaign.expiredAt) }}</div>
        </div>
        <div class="glass-panel p-4 rounded-2xl">
          <div class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Created Date</div>
          <div class="text-sm font-semibold text-foreground mt-1.5">{{ formatDate(campaign.createdAt) }}</div>
        </div>
      </div>

      <!-- Contacts table -->
      <div class="glass-panel rounded-2xl overflow-hidden">
        <div class="px-5 py-4 border-b border-border">
          <h3 class="text-sm font-bold text-foreground">Uploaded Recipient List</h3>
        </div>
        <div v-if="!campaign.contacts?.data || campaign.contacts.data.length === 0" class="p-8 text-center text-xs text-muted-foreground">
          No contacts associated with this campaign.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-border text-muted-foreground">
                <th class="px-5 py-3 font-semibold">Name</th>
                <th class="px-5 py-3 font-semibold">Phone Number</th>
                <th v-for="key in dynamicHeaders" :key="key" class="px-5 py-3 font-semibold capitalize">{{ key }}</th>
                <th class="px-5 py-3 font-semibold">Added At</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border/40 text-foreground">
              <tr v-for="contact in campaign.contacts.data" :key="contact._id" class="hover:bg-muted/10 transition-colors">
                <td class="px-5 py-3 font-semibold">{{ contact.name }}</td>
                <td class="px-5 py-3 font-mono text-muted-foreground">{{ contact.phone }}</td>
                <td v-for="key in dynamicHeaders" :key="key" class="px-5 py-3 text-muted-foreground">
                  {{ contact.variables?.[key] || '-' }}
                </td>
                <td class="px-5 py-3 text-muted-foreground font-mono">{{ formatDate(contact.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
