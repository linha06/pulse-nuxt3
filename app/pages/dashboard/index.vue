<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// API client is auto-imported from utils/api.ts
// Interfaces matching pulse-vue
interface MessageStats {
  totalMessages: number
  totalOutgoing: number
  totalIncoming: number
  totalFailed: number
}

interface TicketStats {
  totalTickets: number
  openTickets: number
  pendingTickets: number
  resolvedTickets: number
  closedTickets: number
  urgentTickets: number
}

interface TemplateStats {
  totalTemplates: number
  activeTemplates: number
  pendingTemplates: number
  rejectedTemplates: number
}

interface PerformanceStats {
  avgResponseTime: string
  satisfactionRate: number
  resolutionRate: number
  activeUsers: number
}

interface BotSummary {
  botSessions: {
    total: number
    active: number
    completed: number
    handoff: number
    idle: number
  }
  handoffRate: number
  completionRate: number
  ai: {
    tokensUsed: number
    tokenQuota: number
    conversations: number
    usagePercent: number
  }
}

interface WeeklyChartData {
  date: string
  incoming: number
  outgoing: number
  failed: number
}

// State
const stats = ref<MessageStats>({
  totalMessages: 154820,
  totalOutgoing: 94250,
  totalIncoming: 60570,
  totalFailed: 1850
})

const ticketStats = ref<TicketStats>({
  totalTickets: 320,
  openTickets: 42,
  pendingTickets: 28,
  resolvedTickets: 215,
  closedTickets: 35,
  urgentTickets: 8
})

const templateStats = ref<TemplateStats>({
  totalTemplates: 18,
  activeTemplates: 15,
  pendingTemplates: 2,
  rejectedTemplates: 1
})

const performanceStats = ref<PerformanceStats>({
  avgResponseTime: '8m 42s',
  satisfactionRate: 94.2,
  resolutionRate: 88.5,
  activeUsers: 14
})

const botSummary = ref<BotSummary>({
  botSessions: { total: 1250, active: 85, completed: 920, handoff: 210, idle: 35 },
  handoffRate: 16.8,
  completionRate: 73.6,
  ai: { tokensUsed: 42580, tokenQuota: 100000, conversations: 620, usagePercent: 42.5 }
})

const weeklyStats = ref<WeeklyChartData[]>([
  { date: 'Jun 01', incoming: 450, outgoing: 820, failed: 12 },
  { date: 'Jun 02', incoming: 510, outgoing: 890, failed: 15 },
  { date: 'Jun 03', incoming: 480, outgoing: 850, failed: 9 },
  { date: 'Jun 04', incoming: 620, outgoing: 980, failed: 22 },
  { date: 'Jun 05', incoming: 750, outgoing: 1240, failed: 30 },
  { date: 'Jun 06', incoming: 680, outgoing: 1120, failed: 18 },
  { date: 'Jun 07', incoming: 710, outgoing: 1180, failed: 20 }
])

const isLoading = ref(false)
const error = ref<string | null>(null)

// Computed
const maxMessages = computed(() => {
  if (!weeklyStats.value || weeklyStats.value.length === 0) return 10
  let max = 10
  weeklyStats.value.forEach(day => {
    if (day.outgoing > max) max = day.outgoing
    if (day.incoming > max) max = day.incoming
  })
  return max
})

function formatDateLabel(dateStr: string | undefined) {
  if (!dateStr) return ''
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const parts = dateStr.split('-')
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const monthIdx = parseInt(parts[1], 10) - 1
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${months[monthIdx]} ${parts[2]}`
    }
  }
  return dateStr
}

const deliveryRate = computed(() => {
  const total = stats.value.totalOutgoing
  const failed = stats.value.totalFailed
  if (total === 0) return '0'
  return ((1 - failed / total) * 100).toFixed(1)
})

// Fetch all dashboard data
const fetchDashboardData = async () => {
  isLoading.value = true
  error.value = null
  try {
    // Attempt to fetch endpoints in parallel.
    // If endpoints are not found/implemented, fallback to mock data defined above.
    const [resCards, resWeekly, resTickets, resTemplates, resPerformance, resBot] = await Promise.allSettled([
      api.get('/dashboard/cards'),
      api.get('/dashboard/chart-data'),
      api.get('/dashboard/tickets'),
      api.get('/dashboard/templates'),
      api.get('/dashboard/performance'),
      api.get('/dashboard/bot-summary')
    ])

    if (resCards.status === 'fulfilled' && resCards.value.data?.data) {
      stats.value = resCards.value.data.data
    }
    if (resWeekly.status === 'fulfilled' && resWeekly.value.data?.data) {
      const allData = resWeekly.value.data.data
      weeklyStats.value = Array.isArray(allData) ? allData.slice(-7) : []
    }
    if (resTickets.status === 'fulfilled' && resTickets.value.data?.data) {
      ticketStats.value = resTickets.value.data.data
    }
    if (resTemplates.status === 'fulfilled' && resTemplates.value.data?.data) {
      templateStats.value = resTemplates.value.data.data
    }
    if (resPerformance.status === 'fulfilled' && resPerformance.value.data?.data) {
      performanceStats.value = resPerformance.value.data.data
    }
    if (resBot.status === 'fulfilled' && resBot.value.data?.data) {
      botSummary.value = resBot.value.data.data
    }
  } catch (err: any) {
    console.warn('Dashboard api endpoints loading failed or partially implemented. Falling back to offline dataset.', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})
</script>

<template>
  <div class="space-y-6">
    
    <!-- Header Page -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Dashboard Overview</span>
        </h2>
        <p class="text-sm text-muted-foreground">Monitor real-time omnichannel traffic, customer SLA, and automation performance.</p>
      </div>

      <button 
        @click="fetchDashboardData"
        :disabled="isLoading"
        class="glass-panel px-4 py-2 text-sm font-semibold text-foreground hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2 rounded-xl border border-border disabled:opacity-50"
      >
        <svg 
          class="w-4 h-4 text-slate-500" 
          :class="{'animate-spin': isLoading}"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.2" />
        </svg>
        <span>{{ isLoading ? 'Refreshing...' : 'Refresh' }}</span>
      </button>
    </div>

    <!-- ═══ KPI CARDS ═══ -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      
      <!-- Total Messages -->
      <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
        <div class="space-y-1">
          <span class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Messages</span>
          <h3 class="text-2xl font-extrabold text-foreground font-mono">{{ stats.totalMessages.toLocaleString() }}</h3>
          <div class="text-xs text-emerald-500 dark:text-emerald-400 flex items-center gap-1 font-semibold">
            <span>↑ Inbound: {{ stats.totalIncoming.toLocaleString() }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
      </div>

      <!-- Delivery Success Rate -->
      <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
        <div class="space-y-1">
          <span class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Delivery Rate</span>
          <h3 class="text-2xl font-extrabold text-emerald-500 dark:text-emerald-400 font-mono">{{ deliveryRate }}%</h3>
          <div class="text-xs text-muted-foreground flex items-center gap-1">
            <span>Sent: {{ stats.totalOutgoing.toLocaleString() }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <!-- Avg Response Time -->
      <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
        <div class="space-y-1">
          <span class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Avg Response</span>
          <h3 class="text-2xl font-extrabold text-foreground font-mono">{{ performanceStats.avgResponseTime }}</h3>
          <div class="text-xs text-muted-foreground flex items-center gap-1">
            <span>SLA target: &lt; 15m</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <!-- Active Open Tickets -->
      <div class="glass-panel p-5 rounded-2xl flex items-center justify-between">
        <div class="space-y-1">
          <span class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Open Tickets</span>
          <h3 class="text-2xl font-extrabold text-rose-500 dark:text-rose-400 font-mono">{{ ticketStats.openTickets + ticketStats.pendingTickets }}</h3>
          <div class="text-xs text-rose-500 flex items-center gap-1 font-semibold">
            <span>Urgent priority: {{ ticketStats.urgentTickets }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
        </div>
      </div>

    </div>

    <!-- ═══ ROW 2: Message Trend + Operational Snapshot ═══ -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Message Trend (7 Days Daily Bar Chart) -->
      <div class="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-6 flex flex-col justify-between min-h-[360px]">
        <div>
          <h3 class="text-base font-bold text-foreground flex items-center gap-2">
            <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2zm9 0v-3a2 2 0 00-2-2h-2a2 2 0 00-2 2v3a2 2 0 002 2h2a2 2 0 002-2z" />
            </svg>
            <span>Message Trend (Last 7 Days)</span>
          </h3>
          <p class="text-xs text-muted-foreground mt-0.5">Daily breakdown of outgoing messages, replies, and channel failures.</p>
        </div>

        <div class="flex items-end justify-between h-48 px-4 border-b border-border/50 pb-2">
          <div v-for="day in weeklyStats" :key="day.date" class="flex flex-col items-center flex-1 group relative cursor-pointer">
            <!-- Tooltip -->
            <div class="absolute bottom-full mb-2 bg-slate-900 text-white dark:bg-slate-950 px-2 py-1 rounded-lg text-xs font-mono shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none text-left whitespace-nowrap min-w-24 border border-slate-800">
              <div class="font-bold text-slate-300 mb-0.5">{{ formatDateLabel(day.date) }}</div>
              <div class="flex justify-between gap-4"><span>Outgoing:</span> <span class="font-bold text-indigo-400">{{ day.outgoing }}</span></div>
              <div class="flex justify-between gap-4"><span>Incoming:</span> <span class="font-bold text-emerald-400">{{ day.incoming }}</span></div>
              <div class="flex justify-between gap-4"><span>Failed:</span> <span class="font-bold text-rose-400">{{ day.failed }}</span></div>
            </div>
            
            <!-- Stacked Bars -->
            <div class="w-8 flex flex-col justify-end h-40 gap-0.5">
              <!-- Outgoing Bar -->
              <div 
                class="bg-primary/70 group-hover:bg-primary rounded-t-sm transition-all"
                :style="{ height: `${(day.outgoing / maxMessages) * 100}%` }"
              ></div>
              <!-- Incoming Bar -->
              <div 
                class="bg-emerald-500/60 group-hover:bg-emerald-500 rounded-t-sm transition-all"
                :style="{ height: `${(day.incoming / maxMessages) * 100}%` }"
              ></div>
            </div>
            <!-- Date label -->
            <span class="text-xs text-muted-foreground font-semibold mt-2">{{ formatDateLabel(day.date) }}</span>
          </div>
        </div>

        <!-- Legend -->
        <div class="flex justify-end gap-6 text-xs text-muted-foreground font-medium px-4">
          <div class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 bg-primary rounded-sm"></span>
            <span>Outgoing Traffic</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 bg-emerald-500/60 rounded-sm"></span>
            <span>Incoming Replies</span>
          </div>
        </div>

      </div>

      <!-- Operational Snapshot -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col justify-between gap-4">
        <div>
          <h3 class="text-base font-bold text-foreground flex items-center gap-2">
            <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span>Operational Snapshot</span>
          </h3>
          <p class="text-xs text-muted-foreground mt-0.5">Core performance indicators and active system blocks.</p>
        </div>

        <div class="space-y-4">
          
          <!-- Message Delivery Progress -->
          <div class="p-3 bg-slate-100/50 dark:bg-slate-950/30 border border-border/40 rounded-xl space-y-1.5">
            <div class="flex justify-between text-xs text-foreground font-semibold">
              <span>Message Delivery</span>
              <span class="text-emerald-500 font-mono">{{ deliveryRate }}%</span>
            </div>
            <div class="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div class="bg-emerald-500 h-full rounded-full transition-all duration-500" :style="{ width: `${deliveryRate}%` }"></div>
            </div>
            <p class="text-xs text-muted-foreground">Only {{ stats.totalFailed }} outbound deliveries failed this month.</p>
          </div>

          <!-- Bot Automation rate -->
          <div class="p-3 bg-slate-100/50 dark:bg-slate-950/30 border border-border/40 rounded-xl space-y-1.5">
            <div class="flex justify-between text-xs text-foreground font-semibold">
              <span>Bot Auto-Resolution</span>
              <span class="text-primary font-mono">{{ botSummary.completionRate }}%</span>
            </div>
            <div class="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div class="bg-primary h-full rounded-full transition-all duration-500" :style="{ width: `${botSummary.completionRate}%` }"></div>
            </div>
            <p class="text-xs text-muted-foreground">{{ botSummary.botSessions.completed }} queries completely resolved by automation.</p>
          </div>

          <!-- AI Token Quota -->
          <div class="p-3 bg-slate-100/50 dark:bg-slate-950/30 border border-border/40 rounded-xl space-y-1.5">
            <div class="flex justify-between text-xs text-foreground font-semibold">
              <span>LLM Token Usage</span>
              <span class="text-amber-500 font-mono">{{ botSummary.ai.usagePercent }}%</span>
            </div>
            <div class="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div class="bg-amber-500 h-full rounded-full transition-all duration-500" :style="{ width: `${botSummary.ai.usagePercent}%` }"></div>
            </div>
            <p class="text-xs text-muted-foreground">{{ botSummary.ai.tokensUsed.toLocaleString() }} / {{ botSummary.ai.tokenQuota.toLocaleString() }} tokens consumed.</p>
          </div>

        </div>
      </div>

    </div>

    <!-- ═══ ROW 3: Secondary Metrics Grid ═══ -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      <!-- Ticket Overview Donut Card -->
      <div class="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
        <div>
          <h4 class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Ticket Lifecycle</h4>
          <p class="text-xs text-muted-foreground mt-0.5">Current distribution of customer support queue.</p>
        </div>

        <!-- Simulated Donut Chart -->
        <div class="relative w-32 h-32 mx-auto flex items-center justify-center">
          <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <!-- Background circle -->
            <path class="text-slate-200 dark:text-slate-800" stroke-width="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Open ticket segment -->
            <path class="text-sky-500" stroke-width="3.2" stroke-dasharray="15, 100" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Pending ticket segment -->
            <path class="text-amber-500" stroke-width="3.2" stroke-dasharray="10, 100" stroke-dashoffset="-15" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Resolved ticket segment -->
            <path class="text-emerald-500" stroke-width="3.2" stroke-dasharray="60, 100" stroke-dashoffset="-25" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Closed ticket segment -->
            <path class="text-slate-500" stroke-width="3.2" stroke-dasharray="15, 100" stroke-dashoffset="-85" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div class="absolute flex flex-col items-center">
            <span class="text-xl font-extrabold text-foreground font-mono">{{ ticketStats.totalTickets }}</span>
            <span class="text-xs text-muted-foreground uppercase font-bold tracking-wider">Tickets</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs font-semibold text-left">
          <div class="flex items-center gap-1.5 text-sky-500"><span class="w-2 h-2 rounded-full bg-sky-500"></span> <span>Open: {{ ticketStats.openTickets }}</span></div>
          <div class="flex items-center gap-1.5 text-amber-500"><span class="w-2 h-2 rounded-full bg-amber-500"></span> <span>Pending: {{ ticketStats.pendingTickets }}</span></div>
          <div class="flex items-center gap-1.5 text-emerald-500"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> <span>Resolved: {{ ticketStats.resolvedTickets }}</span></div>
          <div class="flex items-center gap-1.5 text-slate-500"><span class="w-2 h-2 rounded-full bg-slate-500"></span> <span>Closed: {{ ticketStats.closedTickets }}</span></div>
        </div>
      </div>

      <!-- Bot & AI Sessions Card -->
      <div class="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
        <div>
          <h4 class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Bot & AI Sessions</h4>
          <p class="text-xs text-muted-foreground mt-0.5">Automation coverage and handoff ratios.</p>
        </div>

        <div class="space-y-3">
          <!-- Total Sessions -->
          <div class="flex justify-between items-center text-sm border-b border-border/40 pb-2">
            <span class="text-muted-foreground font-medium">Total Bot Sessions</span>
            <span class="font-bold text-foreground font-mono">{{ botSummary.botSessions.total.toLocaleString() }}</span>
          </div>

          <!-- Completed vs Handoff -->
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs font-semibold">
              <span class="text-emerald-500">Auto Completed</span>
              <span class="text-amber-500">Handoff to Agent</span>
            </div>
            <!-- Double progress bar -->
            <div class="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex">
              <div class="bg-emerald-500 h-full rounded-l-full" :style="{ width: `${botSummary.completionRate}%` }"></div>
              <div class="bg-amber-500 h-full rounded-r-full" :style="{ width: `${botSummary.handoffRate}%` }"></div>
            </div>
            <div class="flex justify-between text-xs text-muted-foreground">
              <span>{{ botSummary.botSessions.completed }} resolved ({{ botSummary.completionRate }}%)</span>
              <span>{{ botSummary.botSessions.handoff }} handoffs ({{ botSummary.handoffRate }}%)</span>
            </div>
          </div>
        </div>

        <div class="p-3 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-between gap-3">
          <div class="space-y-0.5">
            <span class="text-xs text-primary font-extrabold uppercase tracking-wider">Conversations</span>
            <p class="text-sm text-foreground font-semibold font-mono">{{ botSummary.ai.conversations }} active contexts</p>
          </div>
          <svg class="w-6 h-6 text-primary/40 flex-shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>

      <!-- Agent Performance Stats Card -->
      <div class="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
        <div>
          <h4 class="text-sm font-bold text-muted-foreground uppercase tracking-wider">Agent Performance</h4>
          <p class="text-xs text-muted-foreground mt-0.5">Customer satisfaction and active agent logs.</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <!-- Satisfaction Rate -->
          <div class="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-left space-y-1">
            <h5 class="text-lg font-bold text-emerald-500 font-mono">{{ performanceStats.satisfactionRate }}%</h5>
            <p class="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Satisfaction</p>
          </div>

          <!-- Resolution Rate -->
          <div class="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-left space-y-1">
            <h5 class="text-lg font-bold text-primary font-mono">{{ performanceStats.resolutionRate }}%</h5>
            <p class="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Resolution</p>
          </div>

          <!-- Avg Response -->
          <div class="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-left space-y-1">
            <h5 class="text-lg font-bold text-amber-500 font-mono">{{ performanceStats.avgResponseTime }}</h5>
            <p class="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Response time</p>
          </div>

          <!-- Active Agents -->
          <div class="p-3 bg-sky-500/5 border border-sky-500/10 rounded-xl text-left space-y-1">
            <h5 class="text-lg font-bold text-sky-500 font-mono">{{ performanceStats.activeUsers }}</h5>
            <p class="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Active Agents</p>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs text-muted-foreground font-medium border-t border-border/40 pt-2.5">
          <span>Active HSM Templates:</span>
          <span class="font-bold text-foreground">{{ templateStats.activeTemplates }} approved templates</span>
        </div>
      </div>

    </div>

  </div>
</template>

<style scoped>
/* Scoped css helper for gradient backgrounds */
</style>
