<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'

const router = useRouter()

// Step Management
const currentStep = ref(0)
const steps = [
  { title: 'Broadcast Settings', icon: '⚙️' },
  { title: 'Parameter Mapping', icon: '🔗' },
  { title: 'Testing', icon: '🧪' },
  { title: 'Summary', icon: '📋' }
]

// Form State
const form = reactive({
  broadcastName: '',
  scheduleType: 'NOW' as 'NOW' | 'SCHEDULED',
  scheduleDate: '',
  scheduleTime: '',
  description: ''
})

const selectedWabaId = ref<string | null>(null)
const selectedTemplateId = ref<string | null>(null)
const selectedCampaignId = ref<string | null>(null)
const checkLimit = ref(true)
const agentAssignment = ref(false)
const validationError = ref<string | null>(null)
const isSubmitting = ref(false)
const showSuccessModal = ref(false)

// Data from API
const wabaAccounts = ref<any[]>([])
const templates = ref<any[]>([])
const campaigns = ref<any[]>([])
const campaignPreview = ref<any[]>([])
const isLoadingPreview = ref(false)

// Phone Selection State
const wabaPhones = ref<any[]>([])
const selectedPhoneId = ref<string | null>(null)

// Fetch WABA accounts
const fetchWabaAccounts = async () => {
  try {
    const res = await api.get('/waba/accounts')
    wabaAccounts.value = res.data?.data?.data || res.data?.data || []
  } catch {
    try {
      const res = await api.get('/channels', { params: { page: 1, limit: 100, type: 'whatsapp' } })
      wabaAccounts.value = res.data?.data?.data || res.data?.data || []
    } catch {
      wabaAccounts.value = [
        { _id: 'waba-1', channel: { name: 'Main WABA' }, verifiedName: 'Pulse Official', wabaPhone: '+6281234567890' }
      ]
    }
  }
}

// Fetch registered phone numbers for the selected WABA
const fetchWabaPhones = async (wabaId: string) => {
  wabaPhones.value = []
  selectedPhoneId.value = null
  try {
    const res = await api.get('/waba/accounts/phones', { params: { id: wabaId } })
    wabaPhones.value = res.data?.data || res.data || []
    if (wabaPhones.value.length > 0) {
      selectedPhoneId.value = wabaPhones.value[0]._id || wabaPhones.value[0].id
    }
  } catch (err) {
    console.warn('Could not load phone numbers for WABA account', err)
  }
}

// Fetch Templates
const fetchTemplates = async () => {
  try {
    const res = await api.get('/waba/templates', { params: { page: 1, limit: 100 } })
    const all = res.data?.data?.data || res.data?.data || []
    templates.value = all.filter((t: any) => t.status === 'APPROVED')
  } catch {
    templates.value = [
      { _id: 'tpl-1', name: 'promo_ramadan_flash', status: 'APPROVED', category: 'MARKETING' },
      { _id: 'tpl-2', name: 'order_confirmation', status: 'APPROVED', category: 'UTILITY' }
    ]
  }
}

// Fetch Campaigns
const fetchCampaigns = async () => {
  try {
    const res = await api.get('/campaigns', { params: { page: 1, limit: 100 } })
    campaigns.value = res.data?.data?.data || res.data?.data || []
  } catch {
    campaigns.value = [
      { _id: 'camp-1', id: 'camp-1', name: 'Ramadan Flash Sale', code: 'RAMADAN-2026', totalContacts: 1250 }
    ]
  }
}

// Fetch Campaign Preview
const fetchCampaignPreview = async () => {
  if (!selectedCampaignId.value || !selectedTemplateId.value) return
  isLoadingPreview.value = true
  try {
    const res = await api.get('/waba/broadcasts/preview', {
      params: {
        campaign: selectedCampaignId.value,
        template: selectedTemplateId.value,
        agentAssignment: agentAssignment.value
      }
    })
    const previewData = res.data?.data
    campaignPreview.value = previewData?.contactVariables || []
    
    // Setup placeholder mapping length
    const varsCount = previewData?.requiredVariables || previewData?.templateVariables?.length || 0
    parameterMappings.value = Array.from({ length: varsCount }, () => null)
  } catch {
    campaignPreview.value = [
      { name: 'John Doe', phone: '+6281234567890', 'variables.discount_code': 'RAMADAN20' },
      { name: 'Jane Smith', phone: '+6287812345678', 'variables.discount_code': 'RAMADAN25' }
    ]
    parameterMappings.value = [null, null]
  } finally {
    isLoadingPreview.value = false
  }
}

// Parameter mapping array of target indexes
const parameterMappings = ref<(number | string | null)[]>([])

const previewHeaders = computed(() => {
  if (campaignPreview.value.length === 0) return ['name', 'phone']
  return Object.keys(campaignPreview.value[0])
})

// Build WABA payload mappings from columns mapping select
const getPayloadMappings = () => {
  const mappings: string[] = []
  const varsCount = parameterMappings.value.length || 0
  for (let i = 1; i <= varsCount; i++) {
    const headerIdx = parameterMappings.value.findIndex(val => Number(val) === i)
    mappings.push(headerIdx !== -1 ? previewHeaders.value[headerIdx] : '')
  }
  return mappings
}

// Selected names
const selectedWabaName = computed(() => {
  const w = wabaAccounts.value.find(a => (a._id || a.id) === selectedWabaId.value)
  return w?.verifiedName || w?.channel?.name || 'N/A'
})

const selectedTemplateName = computed(() => {
  const t = templates.value.find(a => (a._id || a.id) === selectedTemplateId.value)
  return t?.name || 'N/A'
})

const selectedCampaignName = computed(() => {
  const c = campaigns.value.find(a => (a._id || a.id) === selectedCampaignId.value)
  return c?.name || 'N/A'
})

// Computed for total audience
const totalAudience = computed(() => {
  const c = campaigns.value.find(a => (a._id || a.id) === selectedCampaignId.value)
  return c?.totalContacts || campaignPreview.value.length || 0
})

// Validation for step progression
const canProceedStep = computed(() => {
  if (currentStep.value === 0) {
    return !!(form.broadcastName && selectedWabaId.value && selectedTemplateId.value && selectedCampaignId.value && selectedPhoneId.value)
  }
  return true
})

// Testing
const testPhoneNumber = ref('')

// Navigation
const handleNext = () => {
  validationError.value = null
  if (currentStep.value === 0) {
    if (!form.broadcastName) { validationError.value = 'Broadcast Name is required.'; return }
    if (!selectedWabaId.value) { validationError.value = 'Please select a WABA account.'; return }
    if (!selectedPhoneId.value) { validationError.value = 'Please select a WABA phone number.'; return }
    if (!selectedTemplateId.value) { validationError.value = 'Please select a template.'; return }
    if (!selectedCampaignId.value) { validationError.value = 'Please select a campaign.'; return }
    if (form.scheduleType === 'SCHEDULED' && (!form.scheduleDate || !form.scheduleTime)) {
      validationError.value = 'Scheduled date and time are required.'; return
    }
  }
  if (currentStep.value === steps.length - 1) {
    submitBroadcast()
  } else {
    currentStep.value++
  }
}

const handleBack = () => {
  if (currentStep.value > 0) currentStep.value--
}

const submitBroadcast = async () => {
  isSubmitting.value = true
  validationError.value = null
  try {
    const effectiveMappings = getPayloadMappings()
    if (effectiveMappings.some(m => !m)) {
      throw new Error('Please map all template variables to a campaign column.')
    }

    const payload = {
      name: form.broadcastName,
      waba: selectedWabaId.value,
      phoneId: selectedPhoneId.value,
      campaign: selectedCampaignId.value,
      template: selectedTemplateId.value,
      scheduleType: form.scheduleType === 'NOW' ? 'now' : 'schedule',
      scheduledAt: form.scheduleType === 'NOW' ? new Date().toISOString() : new Date(`${form.scheduleDate}T${form.scheduleTime}`).toISOString(),
      checkLimit: checkLimit.value,
      agentAssignment: agentAssignment.value,
      variableMappings: effectiveMappings
    }

    await api.post('/waba/broadcasts', payload)
    showSuccessModal.value = true
  } catch (err: any) {
    console.error('Failed to submit broadcast', err)
    validationError.value = err.response?.data?.message || err.message || 'Failed to submit broadcast.'
  } finally {
    isSubmitting.value = false
  }
}

const finishCreation = () => {
  showSuccessModal.value = false
  router.push('/broadcast')
}

// Watchers
watch([selectedCampaignId, selectedTemplateId], () => {
  if (selectedCampaignId.value && selectedTemplateId.value) {
    fetchCampaignPreview()
  }
})

watch(selectedWabaId, (newId) => {
  if (newId) {
    fetchWabaPhones(newId)
  } else {
    wabaPhones.value = []
    selectedPhoneId.value = null
  }
})

watch(previewHeaders, (newHeaders) => {
  if (parameterMappings.value.length !== newHeaders.length) {
    parameterMappings.value = newHeaders.map(() => null)
  }
})

onMounted(() => {
  fetchWabaAccounts()
  fetchTemplates()
  fetchCampaigns()
})
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight">Create New Broadcast</h2>
        <p class="text-xs text-muted-foreground">Follow the steps below to launch your WABA broadcast campaign.</p>
      </div>
    </div>

    <!-- Stepper Navigation -->
    <div class="glass-panel p-4 rounded-2xl">
      <div class="flex items-center justify-between">
        <div v-for="(step, index) in steps" :key="index" class="flex items-center" :class="{ 'flex-1': index < steps.length - 1 }">
          <div class="flex items-center gap-2 cursor-pointer" @click="index < currentStep ? currentStep = index : null">
            <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all border"
              :class="[
                index <= currentStep ? 'bg-primary border-primary text-white shadow-md shadow-primary/20' : 'border-border text-muted-foreground bg-muted/10'
              ]"
            >
              <span v-if="index < currentStep">✓</span>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <span class="text-xs font-semibold hidden sm:inline" :class="[index <= currentStep ? 'text-foreground' : 'text-muted-foreground']">
              {{ step.title }}
            </span>
          </div>
          <div v-if="index < steps.length - 1" class="h-px flex-1 mx-4 transition-colors" :class="[index < currentStep ? 'bg-primary' : 'bg-border']"></div>
        </div>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="validationError" class="flex items-center gap-3 p-3 bg-rose-500/5 border border-rose-500/20 text-rose-500 rounded-xl text-xs font-semibold">
      <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
      <span>{{ validationError }}</span>
      <button @click="validationError = null" class="ml-auto hover:text-rose-400 transition-colors">✕</button>
    </div>

    <!-- Step Content -->
    <div class="glass-panel p-6 rounded-2xl min-h-[320px]">
      
      <!-- Step 1: Broadcast Settings -->
      <div v-if="currentStep === 0" class="space-y-5">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-3">Broadcast Settings</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Broadcast Name *</label>
            <input v-model="form.broadcastName" type="text" placeholder="e.g. Ramadan Flash Sale 2026" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" />
          </div>
          
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">WABA Account *</label>
            <select v-model="selectedWabaId" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-card">
              <option :value="null" disabled>Select WABA account</option>
              <option v-for="w in wabaAccounts" :key="w._id" :value="w._id">
                {{ w.verifiedName || w.channel?.name || w.wabaPhone }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">HSM Template *</label>
            <select v-model="selectedTemplateId" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-card">
              <option :value="null" disabled>Select approved template</option>
              <option v-for="t in templates" :key="t._id" :value="t._id">
                {{ t.name }} ({{ t.category || t.status }})
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Campaign *</label>
            <select v-model="selectedCampaignId" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-card">
              <option :value="null" disabled>Select campaign audience</option>
              <option v-for="c in campaigns" :key="c._id || c.id" :value="c._id || c.id">
                {{ c.name }} ({{ c.totalContacts || 0 }} contacts)
              </option>
            </select>
          </div>
        </div>

        <!-- Schedule Options -->
        <div class="border-t border-border pt-5 space-y-4">
          <h4 class="text-xs font-bold text-foreground">Schedule</h4>
          <div class="flex gap-4">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="radio" v-model="form.scheduleType" value="NOW" class="text-primary" />
              <span class="text-xs font-semibold text-foreground">Send Immediately</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="radio" v-model="form.scheduleType" value="SCHEDULED" class="text-primary" />
              <span class="text-xs font-semibold text-foreground">Schedule for Later</span>
            </label>
          </div>
          
          <div v-if="form.scheduleType === 'SCHEDULED'" class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg">
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Date</label>
              <input v-model="form.scheduleDate" type="date" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Time</label>
              <input v-model="form.scheduleTime" type="time" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
            </div>
          </div>
        </div>

        <!-- Options -->
        <div class="border-t border-border pt-5 space-y-3">
          <h4 class="text-xs font-bold text-foreground">Options</h4>
          <div class="flex flex-col gap-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" v-model="checkLimit" class="rounded border-border text-primary w-4 h-4" />
              <span class="text-xs text-foreground">Check messaging limit before sending</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" v-model="agentAssignment" class="rounded border-border text-primary w-4 h-4" />
              <span class="text-xs text-foreground">Enable agent assignment from campaign data</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Step 2: Parameter Mapping -->
      <div v-if="currentStep === 1" class="space-y-5">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-3">Parameter Mapping</h3>
        <p class="text-xs text-muted-foreground">Map your campaign columns to the template's placeholder variables. This determines what data fills each <code class="bg-muted/40 px-1 rounded">&#123;&#123;1&#125;&#125;</code>, <code class="bg-muted/40 px-1 rounded">&#123;&#123;2&#125;&#125;</code>, etc.</p>

        <!-- Preview Table -->
        <div v-if="isLoadingPreview" class="p-6 text-center text-xs text-muted-foreground">Loading campaign preview data...</div>
        <div v-else-if="campaignPreview.length > 0" class="border border-border rounded-xl overflow-hidden">
          <div class="bg-muted/10 px-4 py-2 border-b border-border flex justify-between items-center">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Campaign Data Preview ({{ campaignPreview.length }} rows)</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-border text-muted-foreground">
                  <th v-for="h in previewHeaders" :key="h" class="px-4 py-2 font-semibold">{{ h }}</th>
                </tr>
                <!-- Mapping Row -->
                <tr class="border-b border-border bg-primary/5">
                  <th v-for="(h, hIdx) in previewHeaders" :key="'map-' + h" class="px-4 py-2">
                    <select 
                      v-model="parameterMappings[hIdx]" 
                      class="w-full bg-card border border-border rounded-lg px-2 py-1 text-[10px] text-foreground outline-none"
                    >
                      <option :value="null">Skip</option>
                      <option :value="1">&#123;&#123;1&#125;&#125;</option>
                      <option :value="2">&#123;&#123;2&#125;&#125;</option>
                      <option :value="3">&#123;&#123;3&#125;&#125;</option>
                      <option :value="4">&#123;&#123;4&#125;&#125;</option>
                      <option v-if="agentAssignment" value="Agent|">Agent</option>
                    </select>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border/40 text-foreground">
                <tr v-for="(row, idx) in campaignPreview.slice(0, 5)" :key="idx" class="hover:bg-muted/10 transition-colors">
                  <td v-for="h in previewHeaders" :key="h + '-' + idx" class="px-4 py-2 text-xs">
                    {{ row[h] || '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-else class="p-6 text-center text-xs text-muted-foreground glass-panel rounded-xl">
          <p>No preview data available. Please select a Campaign and Template in the previous step.</p>
        </div>
      </div>

      <!-- Step 3: Testing -->
      <div v-if="currentStep === 2" class="space-y-5">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-3">Broadcast Testing</h3>
        <p class="text-xs text-muted-foreground">Send a test message to verify your template rendering before launching the broadcast.</p>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Test Form -->
          <div class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Test Phone Number</label>
              <input v-model="testPhoneNumber" type="text" placeholder="+62812xxxxxxxx" class="w-full glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" />
            </div>
            
            <div class="p-4 bg-muted/10 border border-border rounded-xl space-y-3">
              <h5 class="text-[10px] font-bold text-muted-foreground uppercase">Test Variables</h5>
              <div class="space-y-2">
                <div v-for="i in 3" :key="i" class="flex items-center gap-3">
                  <span class="text-[10px] font-bold text-muted-foreground w-12">{{ '{{' + i + '}' + '}' }}</span>
                  <input type="text" :placeholder="'Value for variable ' + i" class="flex-1 glass-input px-3 py-1.5 text-[10px] text-foreground bg-transparent" />
                </div>
              </div>
            </div>
            
            <button class="px-4 py-2 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 text-xs font-bold rounded-xl transition-all w-full">
              Send Test Message
            </button>
          </div>

          <!-- Preview -->
          <div class="flex flex-col items-center">
            <div class="w-72 bg-[#0b1620] rounded-[2rem] p-3 shadow-2xl border border-slate-800">
              <div class="bg-[#0f1c28] rounded-[1.5rem] overflow-hidden">
                <!-- Phone header -->
                <div class="bg-[#1f2c33] px-4 py-3 flex items-center gap-2 border-b border-slate-700/30">
                  <div class="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <span class="text-xs font-bold text-emerald-400">P</span>
                  </div>
                  <div class="flex-1">
                    <p class="text-[10px] font-bold text-white">Pulse Official</p>
                    <p class="text-[8px] text-emerald-400">online</p>
                  </div>
                </div>
                <!-- Messages area -->
                <div class="p-3 min-h-[260px] flex flex-col justify-end" style="background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%224%22 height=%224%22 viewBox=%220 0 4 4%22><rect width=%224%22 height=%224%22 fill=%22%230a1520%22/><rect width=%221%22 height=%221%22 fill=%22%230e1a25%22/></svg>'); background-size: 8px 8px;">
                  <div class="bg-[#005c4b] rounded-xl rounded-tr-sm p-3 max-w-[220px] ml-auto shadow-md">
                    <p class="text-[10px] text-white leading-relaxed">Hello &#123;&#123;1&#125;&#125;, thank you for joining our &#123;&#123;2&#125;&#125; campaign. Your code is &#123;&#123;3&#125;&#125;. Enjoy! 🎉</p>
                    <span class="text-[8px] text-emerald-200/60 block text-right mt-1">12:00 ✓✓</span>
                  </div>
                </div>
              </div>
            </div>
            <span class="text-[9px] text-muted-foreground mt-3 font-semibold">WhatsApp Message Preview</span>
          </div>
        </div>
      </div>

      <!-- Step 4: Summary -->
      <div v-if="currentStep === 3" class="space-y-5">
        <h3 class="text-sm font-bold text-foreground border-b border-border pb-3">Broadcast Summary</h3>
        <p class="text-xs text-muted-foreground">Review your broadcast configuration before submitting.</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="space-y-4 p-5 bg-muted/10 border border-border rounded-xl">
            <div v-for="item in [
              { label: 'Broadcast Name', value: form.broadcastName },
              { label: 'WABA Account', value: selectedWabaName },
              { label: 'HSM Template', value: selectedTemplateName },
              { label: 'Campaign', value: selectedCampaignName },
              { label: 'Schedule', value: form.scheduleType === 'NOW' ? 'Send Immediately' : `${form.scheduleDate} ${form.scheduleTime}` },
              { label: 'Total Audience', value: totalAudience.toLocaleString() + ' contacts' },
              { label: 'Check Limit', value: checkLimit ? 'Enabled' : 'Disabled' },
              { label: 'Agent Assignment', value: agentAssignment ? 'Enabled' : 'Disabled' }
            ]" :key="item.label" class="flex flex-col gap-0.5">
              <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{{ item.label }}</span>
              <span class="text-xs font-semibold text-foreground">{{ item.value }}</span>
            </div>
          </div>

          <!-- Mini Preview -->
          <div class="flex flex-col items-center justify-center">
            <div class="w-64 bg-[#0b1620] rounded-[2rem] p-3 shadow-2xl border border-slate-800">
              <div class="bg-[#0f1c28] rounded-[1.5rem] overflow-hidden">
                <div class="bg-[#1f2c33] px-4 py-3 flex items-center gap-2 border-b border-slate-700/30">
                  <div class="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <span class="text-[9px] font-bold text-emerald-400">P</span>
                  </div>
                  <p class="text-[9px] font-bold text-white">{{ selectedWabaName }}</p>
                </div>
                <div class="p-3 min-h-[180px] flex flex-col justify-end" style="background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%224%22 height=%224%22 viewBox=%220 0 4 4%22><rect width=%224%22 height=%224%22 fill=%22%230a1520%22/><rect width=%221%22 height=%221%22 fill=%22%230e1a25%22/></svg>'); background-size: 8px 8px;">
                  <div class="bg-[#005c4b] rounded-xl rounded-tr-sm p-2.5 max-w-[200px] ml-auto shadow-md">
                    <p class="text-[9px] text-white leading-relaxed">Template: {{ selectedTemplateName }}</p>
                    <span class="text-[7px] text-emerald-200/60 block text-right mt-1">{{ form.scheduleType === 'NOW' ? 'Now' : form.scheduleTime }} ✓</span>
                  </div>
                </div>
              </div>
            </div>
            <span class="text-[9px] text-muted-foreground mt-3 font-semibold">Preview</span>
          </div>
        </div>

        <!-- Warning Box -->
        <div class="flex items-start gap-3 p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl">
          <svg class="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
          <div>
            <p class="text-xs font-bold text-amber-500">Important</p>
            <p class="text-[10px] text-amber-500/80 mt-0.5">Once submitted, this broadcast will be queued for sending. Make sure all configurations are correct. Sent messages cannot be recalled.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions Footer -->
    <div class="flex justify-between items-center">
      <button 
        v-if="currentStep > 0"
        @click="handleBack" 
        class="px-4 py-2 border border-border text-foreground hover:bg-muted/10 text-xs font-semibold rounded-xl transition-all"
      >
        Previous Step
      </button>
      <NuxtLink v-else to="/broadcast" class="px-4 py-2 border border-border text-foreground hover:bg-muted/10 text-xs font-semibold rounded-xl transition-all">
        Cancel
      </NuxtLink>

      <button 
        @click="handleNext" 
        :disabled="isSubmitting || (currentStep === 0 && !canProceedStep)"
        class="px-5 py-2 text-xs font-semibold rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center gap-2"
        :class="[
          currentStep === steps.length - 1 
            ? 'bg-emerald-500 text-white shadow-emerald-500/10 hover:bg-emerald-600' 
            : 'bg-primary text-white shadow-primary/10 hover:bg-opacity-95'
        ]"
      >
        <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
        {{ currentStep === steps.length - 1 ? 'Submit Broadcast' : 'Next Step' }}
        <svg v-if="currentStep < steps.length - 1" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
      </button>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="glass-panel max-w-sm w-full p-6 rounded-2xl text-center space-y-4">
        <div class="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h3 class="text-sm font-bold text-foreground">Broadcast Queued Successfully</h3>
          <p class="text-xs text-muted-foreground mt-1">Your broadcast has been submitted and will be processed shortly. Track its progress on the broadcast dashboard.</p>
        </div>
        <button @click="finishCreation" class="w-full py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Back to Broadcasts
        </button>
      </div>
    </div>
  </div>
</template>
