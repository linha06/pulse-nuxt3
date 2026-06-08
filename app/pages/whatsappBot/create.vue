<script setup lang="ts">
import { ref, reactive } from 'vue'

const router = useRouter()

const formData = reactive({
  name: '',
  code: '',
  description: '',
  isActive: true,
  waba: '',
  timeoutMinutes: 30,
  maxIdleMinutes: 5,
  idleMessage: 'Session expired due to inactivity.',
  useSchedule: false,
  timezone: 'Asia/Jakarta',
  outsideScheduleMessage: 'Sorry, we are currently closed. We will get back to you during working hours.',
  schedule: [
    { day: 'monday', label: 'Monday', isActive: true, startTime: '09:00', endTime: '18:00' },
    { day: 'tuesday', label: 'Tuesday', isActive: true, startTime: '09:00', endTime: '18:00' },
    { day: 'wednesday', label: 'Wednesday', isActive: true, startTime: '09:00', endTime: '18:00' },
    { day: 'thursday', label: 'Thursday', isActive: true, startTime: '09:00', endTime: '18:00' },
    { day: 'friday', label: 'Friday', isActive: true, startTime: '09:00', endTime: '18:00' },
    { day: 'saturday', label: 'Saturday', isActive: false, startTime: '09:00', endTime: '13:00' },
    { day: 'sunday', label: 'Sunday', isActive: false, startTime: '09:00', endTime: '13:00' }
  ],
  unknownInputMessage: 'Sorry, I did not understand that.',
  maxRetries: 3
})

const wabaAccounts = ref<any[]>([])

const fetchWabaAccounts = async () => {
  try {
    const res = await api.get('/waba/accounts')
    wabaAccounts.value = res.data?.data?.data || res.data?.data || []
  } catch (err) {
    console.warn('Could not load WABA accounts', err)
    wabaAccounts.value = [
      { _id: 'waba-1', verifiedName: 'Pulse Official WA' },
      { _id: 'waba-2', verifiedName: 'CS Unofficial' }
    ]
  }
}

onMounted(() => {
  fetchWabaAccounts()
})

const handleSave = async () => {
  if (!formData.name || !formData.code || !formData.waba) {
    alert('Please fill in all required fields (Name, Code, and WABA Account).')
    return
  }
  try {
    const payload = {
      name: formData.name,
      code: formData.code,
      description: formData.description,
      isActive: formData.isActive,
      waba: formData.waba,
      sessionConfig: {
        timeoutMinutes: formData.timeoutMinutes,
        maxIdleMinutes: formData.maxIdleMinutes,
        idleMessage: formData.idleMessage
      },
      scheduleConfig: {
        useSchedule: formData.useSchedule,
        timezone: formData.timezone,
        outsideScheduleMessage: formData.outsideScheduleMessage,
        schedule: formData.schedule.map(s => ({
          day: s.day,
          isActive: s.isActive,
          startTime: s.startTime,
          endTime: s.endTime
        }))
      },
      fallbackConfig: {
        unknownInputMessage: formData.unknownInputMessage,
        maxRetries: formData.maxRetries,
        fallbackNodeCode: 'end'
      }
    }
    const res = await api.post('/waba/bots', payload)
    const botId = res.data?.data?.id || res.data?.data?._id || res.data?.id || res.data?._id
    if (botId) {
      router.push(`/whatsappBot/builder?id=${botId}`)
    } else {
      router.push('/whatsappBot')
    }
  } catch (err: any) {
    console.error('Failed to create bot', err)
    alert(err.response?.data?.message || err.message || 'Failed to create bot.')
  }
}
</script>

<template>
  <div class="space-y-6 max-w-4xl mx-auto pb-12">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Create New Auto-Bot</h2>
        <p class="text-xs text-muted-foreground">Set up a new keyword-triggered chatbot for WhatsApp integration.</p>
      </div>
    </div>

    <!-- Settings Card -->
    <div class="glass-panel p-6 rounded-2xl space-y-6">
      
      <!-- General -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2">General Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Bot Name *</label>
            <input v-model="formData.name" type="text" placeholder="e.g. FAQ Support Bot" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Bot Code (Unique ID) *</label>
            <input v-model="formData.code" type="text" placeholder="e.g. support_faq_v1" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">WABA Account *</label>
            <select v-model="formData.waba" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
              <option value="" disabled>Select WABA Account</option>
              <option v-for="acc in wabaAccounts" :key="acc.id || acc._id" :value="acc.id || acc._id">{{ acc.verifiedName || acc.name }}</option>
            </select>
          </div>

          <div class="space-y-2 pt-4 flex items-center gap-2">
            <input v-model="formData.isActive" type="checkbox" id="bot-status" class="rounded border-border text-primary focus:ring-primary w-4 h-4" />
            <label for="bot-status" class="text-xs font-semibold text-foreground select-none cursor-pointer">Bot is Active</label>
          </div>

          <div class="col-span-1 md:col-span-2 space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Description</label>
            <textarea v-model="formData.description" placeholder="Briefly describe the purpose of this bot..." rows="3" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"></textarea>
          </div>
        </div>
      </div>

      <!-- Session Config -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2">Session Configuration</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Session Timeout (Minutes)</label>
            <input v-model.number="formData.timeoutMinutes" type="number" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Max Idle Time (Minutes)</label>
            <input v-model.number="formData.maxIdleMinutes" type="number" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="col-span-1 md:col-span-2 space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Idle Expiry Message</label>
            <input v-model="formData.idleMessage" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
        </div>
      </div>

      <!-- Schedule -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2">Active Schedule</h3>
        
        <div class="flex items-center gap-2 mb-2">
          <input v-model="formData.useSchedule" type="checkbox" id="bot-schedule-enabled" class="rounded border-border text-primary focus:ring-primary w-4 h-4" />
          <label for="bot-schedule-enabled" class="text-xs font-semibold text-foreground select-none cursor-pointer">Use Weekly Schedule</label>
        </div>

        <div v-if="formData.useSchedule" class="space-y-3 pt-2">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Schedule Timezone</label>
              <select v-model="formData.timezone" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="Asia/Jakarta">Asia/Jakarta (GMT+7)</option>
                <option value="Asia/Makassar">Asia/Makassar (GMT+8)</option>
                <option value="Asia/Jayapura">Asia/Jayapura (GMT+9)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div class="sm:col-span-2 space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Outside Schedule Auto-Reply Message</label>
              <input v-model="formData.outsideScheduleMessage" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
            </div>
          </div>

          <div class="border border-border rounded-xl p-3 space-y-2">
            <div v-for="item in formData.schedule" :key="item.day" class="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-border/40 last:border-b-0">
              <span class="text-xs font-semibold text-foreground w-24">{{ item.label }}</span>
              <div class="flex items-center gap-4 flex-1 justify-end">
                <div class="flex items-center gap-1.5">
                  <input v-model="item.isActive" type="checkbox" :id="`active-${item.day}`" class="rounded border-border text-primary focus:ring-primary w-3.5 h-3.5" />
                  <label :for="`active-${item.day}`" class="text-[11px] text-muted-foreground">Open</label>
                </div>
                <input v-model="item.startTime" type="time" :disabled="!item.isActive" class="glass-input px-2 py-1 text-[11px] text-foreground bg-transparent w-24 disabled:opacity-40" />
                <span class="text-xs text-muted-foreground">to</span>
                <input v-model="item.endTime" type="time" :disabled="!item.isActive" class="glass-input px-2 py-1 text-[11px] text-foreground bg-transparent w-24 disabled:opacity-40" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Fallback -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-2">Fallback Configuration</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Unknown Input Message</label>
            <input v-model="formData.unknownInputMessage" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Max Retries before Exiting Flow</label>
            <input v-model.number="formData.maxRetries" type="number" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-border">
        <button 
          @click="handleSave"
          class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/20"
        >
          Create & Build Flow
        </button>
        <button 
          @click="router.back()"
          class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-xl transition-all"
        >
          Cancel
        </button>
      </div>

    </div>
  </div>
</template>
