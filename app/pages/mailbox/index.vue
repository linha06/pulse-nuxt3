<script setup lang="ts">
import { ref } from 'vue'

const currentFolder = ref('inbox') // inbox, sent, draft
const isComposing = ref(false)
const selectedEmail = ref<any>(null)

const emailSubject = ref('')
const emailTo = ref('')
const emailBody = ref('')

const emails = ref([
  { id: '1', folder: 'inbox', from: 'Foreign Client Co.', subject: 'WABA Omnichannel Integration Update', preview: 'Hello team, we need the Meta API key data to proceed...', date: '11:00 PM', body: 'Hello team,\nWe need the Meta API key data to proceed with the validation of our new WABA phone numbers in the dashboard. Please send it before business hours end.\n\nBest regards,\nJohn - Foreign Client Co.' },
  { id: '2', folder: 'inbox', from: 'Lazada Seller Center', subject: 'New Order Notification #10294', preview: 'New order received with ID #10294. Product details: Plain Shirt...', date: '6:45 PM', body: 'New order received with ID #10294.\nProduct details: Plain Black Shirt XL (1x)\nPlease process this order before the shipping deadline.' },
  { id: '3', folder: 'sent', from: 'Pulse Support', subject: 'Resolved Ticket #TKT-1029', preview: 'Your ticket with subject Telegram API Token Issue has been...', date: 'Yesterday', body: 'Hello Budi,\nYour ticket with subject Telegram API Token Issue has been resolved by our support team. Please verify and confirm.\n\nThank you.' }
])

const handleSendEmail = () => {
  if (!emailTo.value || !emailSubject.value) {
    alert('Please complete the Recipient and Subject fields.')
    return
  }
  
  emails.value.unshift({
    id: String(emails.value.length + 1),
    folder: 'sent',
    from: 'You (Pulse Support)',
    subject: emailSubject.value,
    preview: emailBody.value.substring(0, 50) + '...',
    date: 'Just Now',
    body: emailBody.value
  })

  isComposing.value = false
  emailTo.value = ''
  emailSubject.value = ''
  emailBody.value = ''
  currentFolder.value = 'sent'
}
</script>

<template>
  <div class="h-[calc(100vh-8rem)] flex glass-panel rounded-2xl overflow-hidden">
    
    <!-- Left column: Folder Navigation -->
    <div class="w-56 border-r border-border flex flex-col p-4 gap-4">
      <button 
        @click="isComposing = true; selectedEmail = null"
        class="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/25 flex items-center justify-center gap-1.5"
      >
        <span>Compose Email</span>
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <!-- Nav links -->
      <nav class="space-y-1">
        <button 
          @click="currentFolder = 'inbox'; isComposing = false; selectedEmail = null"
          class="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors text-left"
          :class="[currentFolder === 'inbox' && !isComposing ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-foreground']"
        >
          <span>Inbox</span>
        </button>
        <button 
          @click="currentFolder = 'sent'; isComposing = false; selectedEmail = null"
          class="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors text-left"
          :class="[currentFolder === 'sent' && !isComposing ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-foreground']"
        >
          <span>Sent</span>
        </button>
        <button 
          @click="currentFolder = 'draft'; isComposing = false; selectedEmail = null"
          class="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors text-left"
          :class="[currentFolder === 'draft' && !isComposing ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-foreground']"
        >
          <span>Drafts</span>
        </button>
      </nav>
    </div>

    <!-- Center column: Emails list -->
    <div 
      class="w-80 border-r border-border flex flex-col"
      :class="[isComposing || selectedEmail ? 'hidden md:flex' : 'flex']"
    >
      <div class="p-4 border-b border-border">
        <h3 class="text-sm font-bold text-foreground uppercase tracking-wider capitalize">{{ currentFolder }}</h3>
      </div>
      <div class="flex-1 overflow-y-auto divide-y divide-border/40">
        <div v-if="emails.filter(e => e.folder === currentFolder).length === 0" class="p-6 text-center text-xs text-muted-foreground">
          Folder is empty.
        </div>
        <button 
          v-for="email in emails.filter(e => e.folder === currentFolder)"
          :key="email.id"
          @click="selectedEmail = email; isComposing = false"
          class="w-full text-left p-4 hover:bg-muted/10 dark:hover:bg-slate-800/40 transition-all flex flex-col gap-1 border-l-2"
          :class="[selectedEmail?.id === email.id ? 'border-primary bg-primary/5 dark:bg-slate-800/20' : 'border-transparent']"
        >
          <div class="flex justify-between items-baseline">
            <span class="font-bold text-xs text-foreground truncate max-w-[140px]">{{ email.from }}</span>
            <span class="text-[9px] text-muted-foreground">{{ email.date }}</span>
          </div>
          <h4 class="text-xs font-semibold text-foreground truncate">{{ email.subject }}</h4>
          <p class="text-[11px] text-muted-foreground truncate">{{ email.preview }}</p>
        </button>
      </div>
    </div>

    <!-- Right column: Message reading or Composer pane -->
    <div class="flex-1 flex flex-col bg-muted/5 dark:bg-slate-950/20">
      
      <!-- Placeholder: No email and not composing -->
      <div v-if="!selectedEmail && !isComposing" class="flex-1 flex items-center justify-center p-6 text-center">
        <div class="max-w-sm flex flex-col items-center gap-4 text-center">
          <div class="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border border-border flex items-center justify-center text-muted-foreground shadow-xl">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-sm font-bold text-foreground">No Email Selected</h3>
          <p class="text-xs text-muted-foreground">Select a message from the list on the left, or compose a new email to get started.</p>
        </div>
      </div>

      <!-- Reading Pane -->
      <template v-else-if="selectedEmail">
        <div class="h-16 border-b border-border px-6 flex items-center justify-between bg-muted/10 dark:bg-slate-900/35">
          <div class="flex flex-col text-left leading-tight">
            <span class="text-xs font-bold text-foreground">From: {{ selectedEmail.from }}</span>
            <span class="text-[9px] text-muted-foreground mt-0.5">{{ selectedEmail.date }}</span>
          </div>
          <button class="px-3 py-1.5 bg-muted/40 hover:bg-muted/60 dark:bg-slate-900 border border-border text-foreground text-xs font-bold rounded-lg transition-colors">
            Reply
          </button>
        </div>
        <div class="flex-1 p-6 overflow-y-auto space-y-4">
          <h2 class="text-base font-extrabold text-foreground tracking-tight leading-snug">{{ selectedEmail.subject }}</h2>
          <div class="h-px bg-border"></div>
          <p class="text-xs text-foreground/80 whitespace-pre-line leading-relaxed">{{ selectedEmail.body }}</p>
        </div>
      </template>

      <!-- Compose Pane -->
      <template v-else-if="isComposing">
        <div class="h-16 border-b border-border px-6 flex items-center justify-between bg-muted/10 dark:bg-slate-900/35">
          <h3 class="text-xs font-bold text-foreground uppercase tracking-wider">Compose New Email</h3>
          <button 
            @click="handleSendEmail"
            class="px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-opacity-95 shadow-md shadow-primary/20"
          >
            Send
          </button>
        </div>
        <div class="flex-1 p-6 overflow-y-auto space-y-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-[10px] font-semibold text-muted-foreground">To</label>
            <input 
              v-model="emailTo"
              type="email" 
              placeholder="client@business.com" 
              class="glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" 
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-[10px] font-semibold text-muted-foreground">Subject</label>
            <input 
              v-model="emailSubject"
              type="text" 
              placeholder="Enter email subject..." 
              class="glass-input px-3 py-2.5 text-xs text-foreground bg-transparent" 
            />
          </div>
          <div class="flex flex-col gap-1.5 flex-1 h-[calc(100%-12rem)]">
            <label class="text-[10px] font-semibold text-muted-foreground">Email Body</label>
            <textarea 
              v-model="emailBody"
              placeholder="Type your email message here..." 
              rows="10"
              class="flex-1 glass-input px-3 py-3 text-xs text-foreground bg-transparent"
            ></textarea>
          </div>
        </div>
      </template>

    </div>

  </div>
</template>
