<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const router = useRouter()

const formData = reactive({
  wabaId: '',
  name: '',
  category: 'UTILITY',
  language: 'EN',
  headerType: 'NONE',
  headerText: '',
  bodyText: 'Hello {{1}}! Your verification code is {{2}}.',
  footerText: 'This is an automated message.',
  buttonType: 'NONE',
  ctaText: 'Visit Website',
  ctaUrl: 'https://example.com',
  quickReplyText: 'Reply'
})

const wabaAccounts = ref([
  { id: 'w1', name: 'Pulse Support WA' },
  { id: 'w2', name: 'Sales Official WA' }
])

const isSubmitting = ref(false)
const showSuccessModal = ref(false)

const handleSave = () => {
  if (!formData.wabaId || !formData.name || !formData.bodyText) {
    alert('Please fill in WABA Account, Template Name, and Body Text.')
    return
  }
  isSubmitting.value = true
  setTimeout(() => {
    isSubmitting.value = false
    showSuccessModal.value = true
  }, 1000)
}

const finishCreation = () => {
  showSuccessModal.value = false
  router.push('/templates')
}

// Reactive preview representation
const previewBody = computed(() => {
  return formData.bodyText
    .replace(/\{\{\s*1\s*\}\}/g, 'John')
    .replace(/\{\{\s*2\s*\}\}/g, '123-456')
    .replace(/\{\{\s*3\s*\}\}/g, 'order')
})
</script>

<template>
  <div class="space-y-6 max-w-6xl mx-auto pb-12">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Create HSM Template</h2>
        <p class="text-xs text-muted-foreground">Submit a new WhatsApp Business message template for Meta approval.</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Form Panel -->
      <div class="lg:col-span-8 glass-panel p-6 rounded-2xl space-y-6">
        
        <!-- Selection -->
        <div class="space-y-4">
          <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            1. Template Configuration
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="col-span-1 md:col-span-2 space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">WABA Account *</label>
              <select v-model="formData.wabaId" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="" disabled>Select WABA Account</option>
                <option v-for="acc in wabaAccounts" :key="acc.id" :value="acc.id">{{ acc.name }}</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Template Name *</label>
              <input v-model="formData.name" type="text" placeholder="e.g. order_confirmation_v2" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
              <span class="text-[9px] text-muted-foreground">Lowercase letters and underscores only</span>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Category</label>
              <select v-model="formData.category" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="UTILITY">Utility</option>
                <option value="MARKETING">Marketing</option>
                <option value="AUTHENTICATION">Authentication</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Language</label>
              <select v-model="formData.language" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="EN">English</option>
                <option value="ID">Indonesian</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Header Type</label>
              <select v-model="formData.headerType" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="NONE">None</option>
                <option value="TEXT">Text</option>
                <option value="IMAGE">Image</option>
              </select>
            </div>
            <div v-if="formData.headerType === 'TEXT'" class="col-span-1 md:col-span-2 space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Header Text</label>
              <input v-model="formData.headerText" type="text" placeholder="e.g. Order Status Update" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
            </div>
          </div>
        </div>

        <!-- Body content -->
        <div class="space-y-4">
          <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            2. Message Body
          </h3>
          <div class="space-y-2">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Body Text *</label>
            <textarea v-model="formData.bodyText" placeholder="Write your message. Use {{1}}, {{2}} for placeholders..." rows="4" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"></textarea>
            <span class="text-[9px] text-muted-foreground block">Example: Hello \{\{1\}\}! Your order number \{\{2\}\} is shipping today.</span>
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Footer Text (Optional)</label>
            <input v-model="formData.footerText" type="text" placeholder="e.g. Reply STOP to opt out" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
        </div>

        <!-- Interactive Buttons -->
        <div class="space-y-4">
          <h3 class="text-sm font-bold text-foreground border-b border-border pb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>
            3. Action Buttons (Optional)
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-muted-foreground uppercase">Button Type</label>
              <select v-model="formData.buttonType" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent">
                <option value="NONE">None</option>
                <option value="CALL_TO_ACTION">Call To Action (Link)</option>
                <option value="QUICK_REPLY">Quick Reply</option>
              </select>
            </div>
            
            <template v-if="formData.buttonType === 'CALL_TO_ACTION'">
              <div class="space-y-1">
                <label class="text-[10px] font-bold text-muted-foreground uppercase">Button Text</label>
                <input v-model="formData.ctaText" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
              </div>
              <div class="col-span-1 md:col-span-2 space-y-1">
                <label class="text-[10px] font-bold text-muted-foreground uppercase">Website URL</label>
                <input v-model="formData.ctaUrl" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
              </div>
            </template>

            <template v-if="formData.buttonType === 'QUICK_REPLY'">
              <div class="space-y-1">
                <label class="text-[10px] font-bold text-muted-foreground uppercase">Button Text</label>
                <input v-model="formData.quickReplyText" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
              </div>
            </template>
          </div>
        </div>

        <!-- Submit -->
        <div class="flex gap-3 pt-4 border-t border-border">
          <button 
            @click="handleSave"
            :disabled="isSubmitting"
            class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/20 flex items-center gap-1.5"
          >
            <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Create Template
          </button>
          <button 
            @click="router.back()"
            class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-xl transition-all"
          >
            Cancel
          </button>
        </div>

      </div>

      <!-- Smartphone Preview Pane -->
      <div class="lg:col-span-4 flex justify-center">
        <div class="w-full max-w-[300px] bg-slate-900 border-[8px] border-slate-950 rounded-[32px] overflow-hidden shadow-2xl relative aspect-[9/18]">
          <!-- Top Ear notch -->
          <div class="absolute top-0 inset-x-0 h-5 bg-slate-950 flex items-center justify-center z-10">
            <div class="w-16 h-3 bg-black rounded-full"></div>
          </div>

          <!-- Screen -->
          <div class="h-full bg-[#efeae2] flex flex-col pt-5">
            <!-- Header -->
            <div class="bg-[#075e54] text-white p-3 pt-4 flex items-center gap-2">
              <div class="w-7 h-7 rounded-full bg-emerald-700/50 flex items-center justify-center font-bold text-xs">B</div>
              <div>
                <h4 class="text-[11px] font-bold leading-tight">Business Account</h4>
                <p class="text-[8px] text-emerald-250 leading-none">Online</p>
              </div>
            </div>

            <!-- Messages Stream -->
            <div class="flex-1 p-3 overflow-y-auto">
              <div class="max-w-[90%] bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden text-slate-800">
                <!-- Header -->
                <div v-if="formData.headerType === 'TEXT' && formData.headerText" class="p-2 border-b border-slate-100 bg-slate-50 text-[10px] text-slate-700 font-bold">
                  {{ formData.headerText }}
                </div>
                <div v-else-if="formData.headerType === 'IMAGE'" class="p-2 border-b border-slate-100 bg-slate-50 text-center">
                  <span class="w-full h-20 bg-slate-200 rounded flex items-center justify-center text-[9px] text-muted-foreground">
                    📷 Header Image Preview
                  </span>
                </div>

                <!-- Body -->
                <div class="p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {{ previewBody || 'Message body text...' }}
                </div>

                <!-- Footer -->
                <div v-if="formData.footerText" class="px-2.5 pb-2 text-[9px] text-slate-400">
                  {{ formData.footerText }}
                </div>

                <!-- Buttons -->
                <div v-if="formData.buttonType !== 'NONE'" class="border-t border-slate-150 divide-y divide-slate-150 bg-slate-50/50">
                  <div v-if="formData.buttonType === 'CALL_TO_ACTION'" class="p-2 text-center text-[10px] text-[#00a884] font-bold flex items-center justify-center gap-1.5">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    {{ formData.ctaText || 'Visit Website' }}
                  </div>
                  <div v-if="formData.buttonType === 'QUICK_REPLY'" class="p-2 text-center text-[10px] text-[#00a884] font-bold flex items-center justify-center gap-1.5">
                    {{ formData.quickReplyText || 'Reply' }}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="glass-panel max-w-sm w-full p-6 rounded-2xl text-center space-y-4">
        <div class="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h3 class="text-sm font-bold text-foreground">Template Created</h3>
          <p class="text-xs text-muted-foreground mt-1">Your HSM template has been created and submitted to Meta for verification.</p>
        </div>
        <button @click="finishCreation" class="w-full py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all">
          Back to Templates
        </button>
      </div>
    </div>
  </div>
</template>
