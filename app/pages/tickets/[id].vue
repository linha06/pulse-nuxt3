<script setup lang="ts">
import { ref, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

const ticketId = computed(() => route.params.id as string)

interface TimelineEvent {
  id: string
  user: string
  role: string
  avatar?: string
  content: string
  type: 'comment' | 'system'
  timestamp: string
}

interface Ticket {
  id: string
  code: string
  subject: string
  category: string
  priority: string
  status: string
  agent: string
  customer: {
    name: string
    phone: string
    email: string
  }
  createdAt: string
  timeline: TimelineEvent[]
}

const ticket = ref<Ticket | null>(null)
const isLoading = ref(false)
const newComment = ref('')

const handleAddComment = () => {
  if (!newComment.value.trim() || !ticket.value) return
  
  ticket.value.timeline.push({
    id: String(Date.now()),
    user: 'You (Supervisor)',
    role: 'Supervisor',
    content: newComment.value,
    type: 'comment',
    timestamp: new Date().toISOString()
  })
  
  newComment.value = ''
}

const changeStatus = (newStatus: string) => {
  if (!ticket.value) return
  const oldStatus = ticket.value.status
  ticket.value.status = newStatus
  ticket.value.timeline.push({
    id: String(Date.now()),
    user: 'System Bot',
    role: 'System',
    content: `Ticket status updated from "${oldStatus}" to "${newStatus}".`,
    type: 'system',
    timestamp: new Date().toISOString()
  })
}

const changePriority = (newPriority: string) => {
  if (!ticket.value) return
  const oldPriority = ticket.value.priority
  ticket.value.priority = newPriority
  ticket.value.timeline.push({
    id: String(Date.now()),
    user: 'System Bot',
    role: 'System',
    content: `Ticket priority updated from "${oldPriority}" to "${newPriority}".`,
    type: 'system',
    timestamp: new Date().toISOString()
  })
}

const formatDate = (d: string) => {
  if (!d) return '-'
  try { 
    return new Date(d).toLocaleDateString('en-GB') + ' ' + new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) 
  } catch { 
    return '-' 
  }
}

onMounted(async () => {
  const id = ticketId.value
  isLoading.value = true
  try {
    const res = await api.get(`/tickets/${id}`)
    ticket.value = res.data?.data || res.data || null
  } catch (err) {
    console.warn('Could not load ticket details, loading mock details.', err)
    
    const code = id === '1048' ? '#TKT-1048' : (id === '1047' ? '#TKT-1047' : '#TKT-1049')
    const subject = id === '1048' ? 'SMS Campaign Blast Failure' : (id === '1047' ? 'Billing Invoice Discrepancy' : 'WABA OTP Registration Issue')
    const category = id === '1048' ? 'Marketing Support' : (id === '1047' ? 'Billing Support' : 'Technical Support')
    const priority = id === '1048' ? 'High' : (id === '1047' ? 'Low' : 'Medium')
    const status = id === '1048' ? 'In Progress' : (id === '1047' ? 'Resolved' : 'Open')
    const agent = id === '1048' ? 'Supervisor' : (id === '1047' ? 'Cs Agent 2' : 'Cs Agent 1')
    
    ticket.value = {
      id,
      code,
      subject,
      category,
      priority,
      status,
      agent,
      customer: {
        name: 'Jane Smith Customer',
        phone: '+62 812-9876-5432',
        email: 'jane.smith@customer-mail.com'
      },
      createdAt: '2026-06-06T10:30:00Z',
      timeline: [
        {
          id: '1',
          user: 'Jane Smith Customer',
          role: 'Customer',
          content: `Hi support, I am trying to register a new WhatsApp Official WABA OTP channel but it keeps failing at the verification stage. I received the SMS code but typing it in the form does not register properly. Please check my configuration.`,
          type: 'comment',
          timestamp: '2026-06-06T10:30:00Z'
        },
        {
          id: '2',
          user: 'System Bot',
          role: 'System',
          content: 'Ticket was created and assigned to queue Technical Support.',
          type: 'system',
          timestamp: '2026-06-06T10:31:00Z'
        },
        {
          id: '3',
          user: agent,
          role: 'CS Agent',
          content: `Hello Jane, I'm checking the Meta API logs for your WABA ID. It seems the session token expired just as you typed in the OTP code. I will reset the registration flow so you can retry.`,
          type: 'comment',
          timestamp: '2026-06-06T11:15:00Z'
        }
      ]
    }
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex items-center gap-4">
        <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-extrabold text-primary bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">
              {{ ticket?.code || `#TKT-${ticketId}` }}
            </span>
            <span class="text-[10px] text-muted-foreground font-mono">Category: {{ ticket?.category }}</span>
          </div>
          <h2 class="text-lg font-black text-foreground tracking-tight mt-1 flex items-center gap-2">
            {{ ticket?.subject || 'Loading Ticket Details...' }}
          </h2>
        </div>
      </div>

      <!-- Action dropdowns / badge selectors directly on header -->
      <div v-if="ticket" class="flex items-center gap-3 self-start md:self-auto">
        <div class="flex items-center gap-1.5">
          <span class="text-[9px] font-bold text-muted-foreground uppercase">Status:</span>
          <select 
            :value="ticket.status" 
            @change="changeStatus(($event.target as HTMLSelectElement).value)" 
            class="bg-card text-xs font-semibold px-2.5 py-1 rounded-lg border border-border text-foreground focus:outline-none"
          >
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div class="flex items-center gap-1.5">
          <span class="text-[9px] font-bold text-muted-foreground uppercase">Priority:</span>
          <select 
            :value="ticket.priority" 
            @change="changePriority(($event.target as HTMLSelectElement).value)" 
            class="bg-card text-xs font-semibold px-2.5 py-1 rounded-lg border border-border text-foreground focus:outline-none"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-xs text-muted-foreground glass-panel rounded-2xl">
      Loading ticket details...
    </div>

    <div v-else-if="!ticket" class="p-12 text-center text-xs text-muted-foreground glass-panel rounded-2xl">
      Ticket not found.
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Chat timeline & conversation feed -->
      <div class="lg:col-span-8 space-y-6">
        <div class="glass-panel p-6 rounded-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-border/60 pb-3">
            <h3 class="text-xs font-black text-foreground uppercase tracking-wider">Timeline & Resolution Log</h3>
            <span class="text-[10px] text-muted-foreground">Total {{ ticket.timeline.length }} entries</span>
          </div>

          <!-- Timeline message feed -->
          <div class="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            <div v-for="evt in ticket.timeline" :key="evt.id" class="flex gap-4">
              
              <!-- System logs -->
              <template v-if="evt.type === 'system'">
                <div class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 border border-border/50 flex items-center justify-center text-slate-400 dark:text-slate-600 flex-shrink-0">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div class="flex-1 py-1 flex items-center">
                  <div class="text-[11px] text-muted-foreground">
                    <span class="font-bold text-slate-700 dark:text-slate-300">{{ evt.user }}</span>: {{ evt.content }}
                    <span class="text-[9px] text-muted-foreground/80 ml-2 font-mono">{{ formatDate(evt.timestamp) }}</span>
                  </div>
                </div>
              </template>

              <!-- Standard User comment -->
              <template v-else>
                <div class="w-8 h-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {{ evt.user.charAt(0) }}
                </div>
                <div class="flex-1 space-y-1 bg-muted/10 dark:bg-slate-900/10 border border-border/40 p-4 rounded-2xl text-left">
                  <div class="flex justify-between items-center">
                    <div class="flex items-center gap-2">
                      <span class="text-xs font-extrabold text-foreground">{{ evt.user }}</span>
                      <span 
                        class="text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider"
                        :class="[
                          evt.role.toLowerCase() === 'customer' 
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' 
                            : 'bg-primary/10 text-primary border border-primary/20'
                        ]"
                      >
                        {{ evt.role }}
                      </span>
                    </div>
                    <span class="text-[9px] text-muted-foreground font-mono">{{ formatDate(evt.timestamp) }}</span>
                  </div>
                  <p class="text-xs text-foreground leading-relaxed whitespace-pre-wrap mt-1">
                    {{ evt.content }}
                  </p>
                </div>
              </template>
            </div>
          </div>

          <!-- Add Comment block -->
          <div class="pt-5 border-t border-border/60 space-y-3 text-left">
            <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Add Comment / Resolution Note</label>
            <textarea 
              v-model="newComment"
              placeholder="Type your message here..." 
              rows="3"
              class="w-full glass-input px-3.5 py-2.5 text-xs text-foreground bg-transparent"
            ></textarea>
            <div class="flex justify-between items-center">
              <span class="text-[9px] text-muted-foreground">Logged under: {{ ticket.agent }}</span>
              <button 
                @click="handleAddComment"
                class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10"
              >
                Submit Comment
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right column details cards -->
      <div class="lg:col-span-4 space-y-6">
        
        <!-- Customer Info Card -->
        <div class="glass-panel p-5 rounded-2xl text-left space-y-4">
          <h3 class="text-xs font-black text-foreground border-b border-border/60 pb-2 uppercase tracking-wider">Customer Contact</h3>
          
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-indigo-500/15 text-indigo-500 flex items-center justify-center font-bold text-sm">
              {{ ticket.customer.name.charAt(0) }}
            </div>
            <div>
              <p class="text-xs font-bold text-foreground">{{ ticket.customer.name }}</p>
              <p class="text-[9px] text-muted-foreground">ID: CUST-{{ ticketId }}</p>
            </div>
          </div>

          <div class="space-y-2.5 text-xs border-t border-border/40 pt-3.5">
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Phone</span>
              <span class="font-mono text-foreground font-semibold">{{ ticket.customer.phone }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Email</span>
              <span class="font-mono text-foreground font-semibold">{{ ticket.customer.email }}</span>
            </div>
          </div>
        </div>

        <!-- Ticket Details Card -->
        <div class="glass-panel p-5 rounded-2xl text-left space-y-4">
          <h3 class="text-xs font-black text-foreground border-b border-border/60 pb-2 uppercase tracking-wider">Ticket Info</h3>
          
          <div class="space-y-2.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Assigned Agent</span>
              <span class="font-semibold text-foreground">{{ ticket.agent }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Category</span>
              <span class="font-semibold text-foreground">{{ ticket.category }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Created Date</span>
              <span class="font-mono text-foreground">{{ formatDate(ticket.createdAt) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground">Priority Badge</span>
              <span class="px-2 py-0.5 text-[9px] font-bold rounded-md uppercase"
                :class="[
                  ticket.priority === 'High' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                  ticket.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                  'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                ]"
              >
                {{ ticket.priority }}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>
