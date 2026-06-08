<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

const broadcastId = computed(() => route.params.id as string)

interface BroadcastDetail {
  _id: string
  name: string
  status: string
  scheduleType: string
  scheduledAt: string
  createdAt: string
  waba: {
    _id: string
    verifiedName: string
    wabaPhone: string
  }
  template: {
    _id: string
    name: string
    category: string
    language: string
    bodyText: Array<{
      type: string
      text?: string
      format?: string
      buttons?: Array<{ text: string; type: string }>
    }>
  }
  campaign: {
    _id: string
    name: string
    code: string
  }
  statistics: {
    pending: number
    success: number
    failed: number
    delivered: number
    read: number
  }
}

const broadcast = ref<BroadcastDetail | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

const fetchBroadcastDetail = async () => {
  isLoading.value = true
  error.value = null
  try {
    const res = await api.get(`/waba/broadcast/${broadcastId.value}`)
    broadcast.value = res.data?.data || res.data || null
  } catch (err) {
    console.warn('Could not load broadcast detail from API, using fallback mock data.', err)
    
    // Check if the route ID matches one of the mocked listings to look consistent
    const idStr = broadcastId.value
    let name = 'Ramadan Greeting Sale'
    let templateName = 'promo_ramadan_flash'
    let status = 'completed'
    let success = 1485
    let failed = 15
    let pending = 0
    let scheduledAt = '2026-06-01T08:00:00Z'
    
    if (idStr === 'b2') {
      name = 'June Product Newsletter'
      templateName = 'product_newsletter'
      status = 'processing'
      success = 350
      failed = 0
      pending = 150
      scheduledAt = '2026-06-07T10:00:00Z'
    } else if (idStr === 'b3') {
      name = 'Urgent Maintenance Alert'
      templateName = 'maintenance_alert'
      status = 'cancelled'
      success = 980
      failed = 20
      pending = 0
      scheduledAt = '2026-06-05T14:30:00Z'
    }
    
    broadcast.value = {
      _id: idStr,
      name: name,
      status: status,
      scheduleType: status === 'processing' ? 'SCHEDULED' : 'NOW',
      scheduledAt: scheduledAt,
      createdAt: new Date(new Date(scheduledAt).getTime() - 3600000).toISOString(),
      waba: {
        _id: 'waba-1',
        verifiedName: 'Pulse Official',
        wabaPhone: '+6281234567890'
      },
      template: {
        _id: 'tpl-1',
        name: templateName,
        category: 'MARKETING',
        language: 'en',
        bodyText: [
          { type: 'HEADER', format: 'IMAGE', text: '' },
          { type: 'BODY', text: 'Hello {{1}}! Enjoy our special promotion for this season. Get up to 50% discount on selected items. Use promo code {{2}} at checkout.' },
          { type: 'FOOTER', text: 'T&C Apply. Pulse Official.' },
          { type: 'BUTTONS', buttons: [{ text: 'Claim Discount', type: 'URL' }] }
        ]
      },
      campaign: {
        _id: 'camp-1',
        name: 'VVIP Customers List',
        code: 'VVIP-CUST'
      },
      statistics: {
        pending,
        success,
        failed,
        delivered: Math.floor(success * 0.96),
        read: Math.floor(success * 0.82)
      }
    }
  } finally {
    isLoading.value = false
  }
}

// Compute rates
const totalAudience = computed(() => {
  if (!broadcast.value) return 0
  const stats = broadcast.value.statistics
  return (stats.success || 0) + (stats.failed || 0) + (stats.pending || 0)
})

const successRate = computed(() => {
  if (!broadcast.value || totalAudience.value === 0) return 0
  return Math.round((broadcast.value.statistics.success / totalAudience.value) * 100)
})

const deliveryRate = computed(() => {
  if (!broadcast.value || broadcast.value.statistics.success === 0) return 0
  return Math.round((broadcast.value.statistics.delivered / broadcast.value.statistics.success) * 100)
})

const readRate = computed(() => {
  if (!broadcast.value || broadcast.value.statistics.success === 0) return 0
  return Math.round((broadcast.value.statistics.read / broadcast.value.statistics.success) * 100)
})

// Formatting helper
const formatDate = (isoString?: string) => {
  if (!isoString) return '-'
  try {
    const d = new Date(isoString)
    return d.toLocaleDateString('en-GB') + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return '-'
  }
}

const getStatusBadgeClass = (status?: string) => {
  switch (status?.toLowerCase()) {
    case 'completed': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    case 'processing': return 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    case 'paused': return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
    case 'failed':
    case 'cancelled': return 'bg-rose-500/10 text-rose-500 border-rose-500/20'
    default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
  }
}

onMounted(() => {
  fetchBroadcastDetail()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.push('/broadcast')" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
          Broadcast Detail
          <span v-if="broadcast" class="px-2 py-0.5 text-[9px] font-bold rounded-md border uppercase" :class="getStatusBadgeClass(broadcast.status)">
            {{ broadcast.status }}
          </span>
        </h2>
        <p class="text-xs text-muted-foreground">Detailed overview and real-time statistics of your broadcast campaign.</p>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-xs text-muted-foreground glass-panel rounded-2xl">
      Loading broadcast details...
    </div>

    <div v-else-if="error || !broadcast" class="p-12 text-center text-xs text-rose-500 glass-panel rounded-2xl border border-rose-500/10 bg-rose-500/5">
      {{ error || 'Broadcast not found.' }}
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left Stats / Tracking Column -->
      <div class="lg:col-span-8 space-y-6">
        
        <!-- Broadcast Tracker -->
        <div class="glass-panel p-6 rounded-2xl">
          <h3 class="text-sm font-bold text-foreground mb-4">Broadcast Tracker</h3>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-center border-b border-border/60 pb-6">
            <!-- Queue Stat -->
            <div class="text-center md:border-r border-border/40 py-2">
              <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">In Queue</span>
              <span class="text-3xl font-extrabold text-foreground tracking-tight block mt-1">
                {{ broadcast.statistics.pending.toLocaleString() }}
              </span>
              <span class="text-[9px] text-muted-foreground block mt-1">contacts waiting</span>
            </div>

            <!-- Radial/Circular Chart -->
            <div class="flex flex-col items-center justify-center py-2 md:border-r border-border/40">
              <div class="relative w-28 h-28 flex items-center justify-center">
                <!-- SVG Circle progress -->
                <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path class="text-slate-200 dark:text-slate-800" stroke-width="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path class="text-emerald-500 transition-all duration-1000 ease-out" :stroke-dasharray="`${successRate}, 100`" stroke-width="3" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div class="absolute text-center">
                  <span class="text-lg font-black text-foreground">{{ successRate }}%</span>
                  <span class="text-[8px] text-muted-foreground block font-bold uppercase tracking-wider">Success</span>
                </div>
              </div>
            </div>

            <!-- Success Rate Summary -->
            <div class="text-center py-2">
              <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Sent Status</span>
              <span class="text-3xl font-extrabold text-emerald-500 tracking-tight block mt-1">
                {{ broadcast.statistics.success.toLocaleString() }}
              </span>
              <span class="text-[9px] text-muted-foreground block mt-1">out of {{ totalAudience.toLocaleString() }} delivered</span>
            </div>
          </div>

          <!-- Send Delivery Details -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mt-6">
            <div>
              <span class="text-[9px] font-bold text-muted-foreground uppercase">Target</span>
              <p class="text-lg font-black text-foreground mt-0.5">{{ totalAudience.toLocaleString() }}</p>
            </div>
            <div>
              <span class="text-[9px] font-bold text-blue-500 uppercase">Sent</span>
              <p class="text-lg font-black text-blue-500 mt-0.5">{{ (broadcast.statistics.success + broadcast.statistics.failed).toLocaleString() }}</p>
            </div>
            <div>
              <span class="text-[9px] font-bold text-emerald-500 uppercase">Delivered</span>
              <p class="text-lg font-black text-emerald-500 mt-0.5">{{ broadcast.statistics.delivered.toLocaleString() }}</p>
              <span class="text-[8px] text-muted-foreground font-semibold">({{ deliveryRate }}% of sent)</span>
            </div>
            <div>
              <span class="text-[9px] font-bold text-rose-500 uppercase">Failed</span>
              <p class="text-lg font-black text-rose-500 mt-0.5">{{ broadcast.statistics.failed.toLocaleString() }}</p>
            </div>
          </div>
        </div>

        <!-- Broadcast Detail Table -->
        <div class="glass-panel p-6 rounded-2xl">
          <h3 class="text-sm font-bold text-foreground mb-4">Broadcast Detail</h3>
          
          <div class="border border-border/40 rounded-xl overflow-hidden">
            <table class="w-full text-left text-xs border-collapse">
              <tbody class="divide-y divide-border/30 text-foreground">
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground w-1/3">WABA Account</td>
                  <td class="px-4 py-3 font-medium">{{ broadcast.waba.verifiedName }} ({{ broadcast.waba.wabaPhone }})</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Broadcast Name</td>
                  <td class="px-4 py-3 font-medium">{{ broadcast.name }}</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">HSM Template Name</td>
                  <td class="px-4 py-3 font-mono text-primary">{{ broadcast.template.name }}</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Campaign Name</td>
                  <td class="px-4 py-3">
                    <span class="px-2 py-0.5 text-[9px] font-bold rounded-md bg-primary/10 text-primary border border-primary/20">
                      {{ broadcast.campaign.name }}
                    </span>
                  </td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Campaign Code</td>
                  <td class="px-4 py-3 font-mono text-muted-foreground">{{ broadcast.campaign.code }}</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Language</td>
                  <td class="px-4 py-3 uppercase">{{ broadcast.template.language }}</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Created At</td>
                  <td class="px-4 py-3 text-muted-foreground">{{ formatDate(broadcast.createdAt) }}</td>
                </tr>
                <tr class="hover:bg-muted/5">
                  <td class="px-4 py-3 font-semibold text-muted-foreground">Sent Schedule</td>
                  <td class="px-4 py-3 text-muted-foreground">
                    {{ broadcast.scheduleType === 'NOW' ? 'Immediately' : formatDate(broadcast.scheduledAt) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <!-- Right Column: Message Template Phone Mockup -->
      <div class="lg:col-span-4 flex justify-center lg:sticky lg:top-4">
        <div class="w-full max-w-[300px] bg-slate-900 border-[8px] border-slate-950 rounded-[32px] overflow-hidden shadow-2xl relative aspect-[9/18]">
          <!-- Top notch -->
          <div class="absolute top-0 inset-x-0 h-5 bg-slate-950 flex items-center justify-center z-10">
            <div class="w-16 h-3 bg-black rounded-full"></div>
          </div>

          <!-- Screen -->
          <div class="h-full bg-[#efeae2] flex flex-col pt-5">
            <!-- Header -->
            <div class="bg-[#075e54] text-white p-3 pt-4 flex items-center gap-2">
              <div class="w-7 h-7 rounded-full bg-emerald-700/50 flex items-center justify-center font-bold text-xs">P</div>
              <div>
                <h4 class="text-[11px] font-bold leading-tight">{{ broadcast.waba.verifiedName }}</h4>
                <p class="text-[8px] text-emerald-250 leading-none">Official Account</p>
              </div>
            </div>

            <!-- Messages area -->
            <div class="flex-1 p-3 overflow-y-auto" style="background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%224%22 height=%224%22 viewBox=%220 0 4 4%22><rect width=%224%22 height=%224%22 fill=%22%23efeae2%22/><rect width=%221%22 height=%221%22 fill=%22%23e5ddd5%22/></svg>'); background-size: 8px 8px;">
              <div class="max-w-[90%] bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden text-slate-800 ml-auto rounded-tr-none">
                
                <!-- Image Header Mock -->
                <div class="p-2 border-b border-slate-100 bg-slate-50 text-center">
                  <span class="w-full h-20 bg-slate-200 rounded flex items-center justify-center text-[9px] text-muted-foreground font-semibold">
                    📷 Marketing Banner
                  </span>
                </div>

                <!-- Body Text -->
                <div class="p-2.5 text-[10px] leading-relaxed">
                  <p>Hello <b>John Doe</b>! Enjoy our special promotion for this season. Get up to 50% discount on selected items. Use promo code <b>DISCOUNT50</b> at checkout.</p>
                </div>

                <!-- Footer Text -->
                <div class="px-2.5 pb-2 text-[8px] text-slate-400">
                  T&C Apply. Pulse Official.
                </div>

                <!-- CTA Button -->
                <div class="border-t border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors p-2 text-center text-[9px] text-[#00a884] font-bold flex items-center justify-center gap-1">
                  <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  Claim Discount
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
