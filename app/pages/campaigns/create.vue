<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const router = useRouter()

const currentStep = ref(1)

const campaignForm = reactive({
  name: '',
  code: '',
  expiredAt: '',
  status: true,
  file: null as File | null,
  fileName: '',
  phoneColumn: 'phone'
})

const fileInput = ref<HTMLInputElement | null>(null)
const isDragOver = ref(false)

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    if (file) {
      campaignForm.file = file
      campaignForm.fileName = file.name
    }
  }
}

const handleFileDrop = (e: DragEvent) => {
  isDragOver.value = false
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    const file = e.dataTransfer.files[0]
    if (file) {
      campaignForm.file = file
      campaignForm.fileName = file.name
    }
  }
}

const mockPreviewHeaders = ['name', 'phone', 'discount_code']
const mockPreviewData = [
  { name: 'John Doe', phone: '+6281234567890', discount_code: 'RAMADAN20' },
  { name: 'Jane Smith', phone: '+6287812345678', discount_code: 'RAMADAN25' },
  { name: 'Bob Johnson', phone: '+6281311112222', discount_code: 'RAMADAN20' },
  { name: 'Alice Williams', phone: '+6285744445555', discount_code: 'RAMADAN30' }
]

const canProceed = computed(() => {
  if (currentStep.value === 1) {
    return !!(campaignForm.name && campaignForm.code && campaignForm.expiredAt)
  }
  if (currentStep.value === 2) {
    return !!campaignForm.file || campaignForm.fileName !== ''
  }
  return true
})

const nextStep = () => {
  if (currentStep.value < 4 && canProceed.value) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const isSubmitting = ref(false)
const showSuccessModal = ref(false)

const submitCampaign = () => {
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    showSuccessModal.value = true
  }, 1000)
}

const finishCreation = () => {
  showSuccessModal.value = false
  router.push('/campaigns')
}
</script>

<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight">Create New Campaign</h2>
        <p class="text-xs text-muted-foreground">Launch a new message broadcast campaign in 4 simple steps.</p>
      </div>
    </div>

    <!-- Stepper Navigation -->
    <div class="glass-panel p-4 rounded-2xl flex justify-between items-center text-xs">
      <div v-for="step in 4" :key="step" class="flex items-center flex-1 last:flex-none">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-full flex items-center justify-center font-bold transition-all border"
            :class="[
              currentStep === step ? 'bg-primary border-primary text-white scale-110 shadow-md shadow-primary/20' : 
              currentStep > step ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'border-border text-muted-foreground'
            ]"
          >
            <span v-if="currentStep > step">✓</span>
            <span v-else>{{ step }}</span>
          </div>
          <span class="font-semibold" :class="[currentStep === step ? 'text-foreground font-bold' : 'text-muted-foreground']">
            {{ step === 1 ? 'Details' : step === 2 ? 'Upload File' : step === 3 ? 'Column Mapping' : 'Confirm' }}
          </span>
        </div>
        <div v-if="step < 4" class="h-px bg-border flex-1 mx-4"></div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="glass-panel p-6 rounded-2xl">
      <!-- Step 1: Details -->
      <div v-if="currentStep === 1" class="space-y-4">
        <h3 class="text-sm font-bold text-foreground mb-4">Step 1: Enter Campaign Details</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Campaign Name</label>
            <input v-model="campaignForm.name" type="text" placeholder="e.g. Ramadan Promo Flash Sale" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Campaign Code</label>
            <input v-model="campaignForm.code" type="text" placeholder="e.g. RAMADAN-2026" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Expiration Date</label>
            <input v-model="campaignForm.expiredAt" type="datetime-local" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>

          <div class="space-y-2 pt-4 flex items-center gap-2">
            <input v-model="campaignForm.status" type="checkbox" id="campaign-status" class="rounded border-border text-primary focus:ring-primary w-4 h-4" />
            <label for="campaign-status" class="text-xs font-semibold text-foreground select-none cursor-pointer">Set Campaign to Active immediately</label>
          </div>
        </div>
      </div>

      <!-- Step 2: Upload File -->
      <div v-if="currentStep === 2" class="space-y-4">
        <h3 class="text-sm font-bold text-foreground mb-2">Step 2: Upload Recipient List</h3>
        <p class="text-xs text-muted-foreground mb-4">Upload an Excel or CSV file containing your contacts. Please ensure there is a phone number column.</p>

        <div 
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="handleFileDrop"
          class="border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center cursor-pointer"
          :class="[isDragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground']"
          @click="fileInput?.click()"
        >
          <input ref="fileInput" type="file" accept=".csv,.xlsx,.xls" class="hidden" @change="handleFileSelect" />
          
          <svg class="w-8 h-8 text-muted-foreground mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          <span class="text-xs font-semibold text-foreground">Click to select or drag & drop file here</span>
          <span class="text-[10px] text-muted-foreground mt-1">Accepts CSV, XLSX or XLS (max. 10MB)</span>
        </div>

        <!-- File selected indicator -->
        <div v-if="campaignForm.fileName || campaignForm.file" class="flex items-center gap-3 p-3 bg-muted/20 border border-border rounded-xl">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-semibold text-foreground truncate">{{ campaignForm.fileName || 'selected-file.xlsx' }}</p>
            <p class="text-[10px] text-muted-foreground">File ready for parsing</p>
          </div>
          <button @click="campaignForm.file = null; campaignForm.fileName = ''" class="p-1 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      <!-- Step 3: Column Mapping -->
      <div v-if="currentStep === 3" class="space-y-4">
        <h3 class="text-sm font-bold text-foreground mb-2">Step 3: Column Mapping</h3>
        <p class="text-xs text-muted-foreground mb-4">Identify which column contains the recipient phone numbers. You can also view a preview of the parsed records.</p>

        <div class="flex items-center gap-4 max-w-sm mb-4">
          <label class="text-xs font-semibold text-foreground whitespace-nowrap">Phone Number Column:</label>
          <select v-model="campaignForm.phoneColumn" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
            <option value="phone">phone (Default)</option>
            <option value="name">name</option>
            <option value="discount_code">discount_code</option>
          </select>
        </div>

        <div class="border border-border rounded-xl overflow-hidden">
          <div class="bg-muted/10 px-4 py-2 border-b border-border">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">File Preview (First 4 rows)</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-border text-muted-foreground">
                  <th v-for="header in mockPreviewHeaders" :key="header" class="px-4 py-2 font-semibold">
                    <span :class="{'text-primary font-bold': header === campaignForm.phoneColumn}">
                      {{ header }} {{ header === campaignForm.phoneColumn ? '(Mapped)' : '' }}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border/40 text-foreground">
                <tr v-for="(row, idx) in mockPreviewData" :key="idx" class="hover:bg-muted/10 transition-colors">
                  <td v-for="header in mockPreviewHeaders" :key="header" class="px-4 py-2" :class="{'font-mono text-primary font-semibold': header === campaignForm.phoneColumn}">
                    {{ row[header as keyof typeof row] }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Step 4: Confirm -->
      <div v-if="currentStep === 4" class="space-y-6">
        <h3 class="text-sm font-bold text-foreground mb-4">Step 4: Confirm Campaign Launch</h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/10 p-4 rounded-xl border border-border">
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Campaign Name</span>
            <p class="text-xs font-semibold text-foreground">{{ campaignForm.name }}</p>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Campaign Code</span>
            <p class="text-xs font-semibold text-foreground font-mono">{{ campaignForm.code }}</p>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Expiration Date</span>
            <p class="text-xs font-semibold text-foreground">{{ campaignForm.expiredAt }}</p>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">File Name</span>
            <p class="text-xs font-semibold text-foreground truncate">{{ campaignForm.fileName || 'contacts.xlsx' }}</p>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Total Contacts detected</span>
            <p class="text-xs font-semibold text-foreground">1,250 Contacts</p>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-muted-foreground uppercase">Initial Status</span>
            <p class="text-xs font-semibold text-foreground">
              <span class="px-2 py-0.5 rounded text-[9px] font-bold" :class="[campaignForm.status ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-500/20']">
                {{ campaignForm.status ? 'Active' : 'Inactive' }}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions Footer -->
    <div class="flex justify-between items-center">
      <button 
        @click="prevStep" 
        :disabled="currentStep === 1"
        class="px-4 py-2 border border-border text-foreground hover:bg-muted/10 text-xs font-semibold rounded-xl transition-all disabled:opacity-50"
      >
        Back
      </button>

      <button 
        v-if="currentStep < 4"
        @click="nextStep" 
        :disabled="!canProceed"
        class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
      >
        Next Step
      </button>

      <button 
        v-else
        @click="submitCampaign" 
        :disabled="isSubmitting"
        class="px-5 py-2 bg-emerald-500 text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50 flex items-center gap-2"
      >
        <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
        Create Campaign
      </button>
    </div>

    <!-- Success Modal Dialog -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="glass-panel max-w-sm w-full p-6 rounded-2xl text-center space-y-4">
        <div class="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h3 class="text-sm font-bold text-foreground">Campaign Created</h3>
          <p class="text-xs text-muted-foreground mt-1">Your broadcast campaign has been created successfully. All recipient data has been mapped and parsed.</p>
        </div>
        <button @click="finishCreation" class="w-full py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Back to Campaigns
        </button>
      </div>
    </div>
  </div>
</template>
