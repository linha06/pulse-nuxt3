<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue'
import { useChatStore } from '~/stores/chat'

const chatStore = useChatStore()
const messageText = ref('')
const searchChat = ref('')
const selectedChannel = ref('all') // all, whatsapp-official, whatsapp-unofficial, telegram, email
const showRightSidebar = ref(true)
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)

// For Ticket Creation Mock
const isCreateTicketOpen = ref(false)
const ticketSubject = ref('')
const ticketPriority = ref('medium')
const ticketCategory = ref('support')

const selectChat = async (id: string) => {
  await chatStore.openChat(id)
  nextTick(() => {
    scrollToBottom()
  })
}

const handleListScroll = (e: Event) => {
  const target = e.target as HTMLElement
  if (target.scrollHeight - target.scrollTop - target.clientHeight < 20) {
    chatStore.loadMoreChats()
  }
}

const handleSend = async () => {
  if (!messageText.value.trim() && !selectedFile.value) return
  await chatStore.sendMessage(messageText.value, selectedFile.value)
  messageText.value = ''
  selectedFile.value = null
  if (fileInput.value) fileInput.value.value = ''
  nextTick(() => {
    scrollToBottom()
  })
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    selectedFile.value = target.files[0] || null
  }
}

const triggerFileSelect = () => {
  fileInput.value?.click()
}

const scrollToBottom = () => {
  const chatArea = document.getElementById('chat-scroll-area')
  if (chatArea) {
    chatArea.scrollTop = chatArea.scrollHeight
  }
}

// Filter chats based on search and channel
const filteredChats = computed(() => {
  return chatStore.chats.filter(chat => {
    const nameToSearch = chat.fullName || ''
    const phoneToSearch = chat.phone || ''
    const matchesSearch = nameToSearch.toLowerCase().includes(searchChat.value.toLowerCase()) || 
                          phoneToSearch.includes(searchChat.value)
    
    const matchesChannel = selectedChannel.value === 'all' || 
                           (selectedChannel.value === 'whatsapp-official' && chat.wabaId) ||
                           (selectedChannel.value === 'whatsapp-unofficial' && !chat.wabaId)
    
    return matchesSearch && matchesChannel
  })
})

onMounted(async () => {
  chatStore.activeChat = null
  await chatStore.fetchChats()
})

// Format ISO date to local time HH:MM
const formatTime = (isoString?: string) => {
  if (!isoString) return ''
  try {
    const d = new Date(isoString)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}
</script>

<template>
  <div class="h-[calc(100vh-8rem)] flex glass-panel rounded-2xl overflow-hidden">
    
    <!-- Left Pane: Conversations List -->
    <div class="w-80 border-r border-border flex flex-col bg-muted/15 dark:bg-slate-900/35">
      <!-- Search & Title -->
      <div class="p-4 border-b border-border space-y-3">
        <h2 class="text-xl font-bold text-foreground tracking-tight">Conversations</h2>
        <div class="relative">
          <input 
            v-model="searchChat"
            type="text" 
            placeholder="Search active chats..."
            class="w-full glass-input pl-9 pr-4 py-2.5 text-sm text-foreground bg-transparent"
          />
          <svg class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <!-- Channel filter tabs -->
      <div class="px-4 py-2 border-b border-border flex gap-2 overflow-x-auto">
        <button 
          @click="selectedChannel = 'all'"
          class="px-2.5 py-1 text-xs font-semibold rounded-full border transition-all whitespace-nowrap"
          :class="[selectedChannel === 'all' ? 'bg-primary border-primary text-white' : 'border-border text-muted-foreground hover:border-muted']"
        >
          All
        </button>
        <button 
          @click="selectedChannel = 'whatsapp-official'"
          class="px-2.5 py-1 text-xs font-semibold rounded-full border transition-all whitespace-nowrap flex items-center gap-1"
          :class="[selectedChannel === 'whatsapp-official' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-400' : 'border-border text-muted-foreground hover:border-muted']"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> WA Official
        </button>
        <button 
          @click="selectedChannel = 'whatsapp-unofficial'"
          class="px-2.5 py-1 text-xs font-semibold rounded-full border transition-all whitespace-nowrap flex items-center gap-1"
          :class="[selectedChannel === 'whatsapp-unofficial' ? 'bg-teal-500/20 border-teal-500/40 text-teal-600 dark:text-teal-400' : 'border-border text-muted-foreground hover:border-muted']"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-teal-500"></span> WA Unofficial
        </button>
      </div>

      <!-- Chats List -->
      <div 
        @scroll="handleListScroll"
        class="flex-1 overflow-y-auto divide-y divide-border/30"
      >
        <div v-if="chatStore.isListLoading" class="p-6 text-center text-sm text-muted-foreground">
          Loading chats...
        </div>
        <div v-else-if="filteredChats.length === 0" class="p-6 text-center text-sm text-muted-foreground">
          No conversations found.
        </div>
        <button 
          v-for="chat in filteredChats" 
          :key="chat.id"
          @click="selectChat(chat.id)"
          class="w-full text-left p-4 hover:bg-muted/15 transition-all flex gap-3 relative border-l-2"
          :class="[chatStore.activeChat?.id === chat.id ? 'border-primary bg-primary/5 dark:bg-slate-800/20' : 'border-transparent']"
        >
          <!-- Avatar -->
          <div class="relative flex-shrink-0">
            <img :src="chat.avatar" class="w-10 h-10 rounded-full border border-border bg-muted/20" />
            <span class="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-slate-950 absolute bottom-0 right-0"></span>
          </div>

          <!-- Summary Info -->
          <div class="flex-1 min-w-0">
            <div class="flex justify-between items-baseline mb-0.5">
              <span class="font-bold text-sm text-foreground truncate">{{ chat.fullName }}</span>
              <span class="text-xs text-muted-foreground">{{ formatTime(chat.lastMessage?.time) }}</span>
            </div>
            <p class="text-sm text-muted-foreground truncate mb-1" v-if="chat.lastMessage">
              {{ chat.lastMessage.isSent ? 'You: ' : '' }}{{ chat.lastMessage.message }}
            </p>
            <div class="flex items-center gap-1.5">
              <!-- Channel Indicator Badge -->
              <span 
                class="px-1.5 py-0.5 text-xs font-bold rounded-md uppercase border"
                :class="[chat.wabaId ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' : 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20']"
              >
                {{ chat.wabaId ? 'WA Official' : 'WA Unofficial' }}
              </span>
              <span v-for="tag in chat.tags" :key="tag" class="px-1.5 py-0.5 text-xs font-medium rounded-md bg-muted/40 border border-border text-foreground">
                {{ tag }}
              </span>
            </div>
          </div>

          <!-- Unseen messages badge -->
          <div v-if="chat.unseenMsgs > 0" class="w-5 h-5 rounded-full bg-primary flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 shadow-lg shadow-primary/20">
            <span class="text-xs font-bold text-white">{{ chat.unseenMsgs }}</span>
          </div>
        </button>

        <!-- Spinner for prefetching or page loading -->
        <div v-if="chatStore.isPrefetching" class="p-4 flex justify-center items-center border-t border-border/10">
          <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
        </div>
      </div>

    </div>

    <!-- Center Pane: Chat Log & Input -->
    <div class="flex-1 flex flex-col bg-muted/5 dark:bg-slate-950/20">
      
      <div v-if="!chatStore.activeChat" class="flex-1 flex items-center justify-center p-6 text-center">
        <div class="max-w-sm flex flex-col items-center gap-4 text-center">
          <div class="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground shadow-xl">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h3 class="text-base font-bold text-foreground">No Conversation Selected</h3>
          <p class="text-sm text-muted-foreground">Select a conversation from the left pane to view history and start messaging.</p>
        </div>
      </div>

      <template v-else>
        <!-- Header -->
        <div class="h-16 border-b border-border px-6 flex items-center justify-between bg-muted/15 dark:bg-slate-900/35">
          <div class="flex items-center gap-3">
            <img :src="chatStore.activeChat.avatar" class="w-9 h-9 rounded-full border border-border bg-muted/20" />
            <div class="flex flex-col text-left">
              <span class="text-sm font-bold text-foreground">{{ chatStore.activeChat.fullName }}</span>
              <span class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Online
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2">
            <button class="px-3 py-1.5 rounded-lg border border-border hover:bg-muted/30 text-foreground text-sm font-semibold transition-all">
              Summarize (AI)
            </button>
            <button class="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm font-bold transition-all">
              Resolve Chat
            </button>
            <button 
              @click="showRightSidebar = !showRightSidebar"
              class="w-9 h-9 rounded-lg hover:bg-muted/30 border border-border flex items-center justify-center text-muted-foreground transition-all"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Chat Area (Scrollable Feed) -->
        <div 
          id="chat-scroll-area" 
          class="flex-1 overflow-y-auto p-6 space-y-4 bg-muted/10 dark:bg-slate-950/40"
        >
          <div v-if="chatStore.isChatLoading" class="text-center text-sm text-muted-foreground p-6">
            Loading chat history...
          </div>
          
          <template v-else>
            <div 
              v-for="msg in chatStore.activeChat.messages" 
              :key="msg.id"
              class="flex flex-col max-w-[70%]"
              :class="[msg.isSent ? 'ms-auto items-end' : 'me-auto items-start']"
            >
              <!-- Bubble -->
              <div 
                class="p-3.5 rounded-2xl shadow-md border"
                :class="[
                  msg.isSent 
                    ? 'bg-primary text-white border-primary/20 rounded-tr-none' 
                    : 'bg-card text-foreground border-border rounded-tl-none'
                ]"
              >
                <!-- Render image if attachment is an image -->
                <div v-if="msg.attachment" class="mb-2 rounded-lg overflow-hidden border border-border">
                  <img :src="msg.attachment.url" class="max-w-xs max-h-48 object-cover cursor-pointer" />
                </div>
                
                <p class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.message }}</p>
              </div>

              <!-- Message metadata (Time + Status checks) -->
              <div class="flex items-center gap-1.5 mt-1 px-1">
                <span class="text-xs text-muted-foreground">{{ formatTime(msg.time) }}</span>
                <span v-if="msg.isSent" class="text-sm">
                  <!-- Check status icon -->
                  <svg v-if="msg.status === 'pending'" class="w-3.5 h-3.5 text-muted-foreground animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span v-else-if="msg.status === 'read'" class="text-sky-500">✓✓</span>
                  <span v-else-if="msg.status === 'delivered'" class="text-muted-foreground">✓✓</span>
                  <span v-else-if="msg.status === 'failed'" class="text-rose-500 font-bold font-mono">!</span>
                  <span v-else class="text-muted-foreground">✓</span>
                </span>
              </div>
            </div>
          </template>
        </div>

        <!-- Input Area -->
        <div class="p-4 border-t border-border bg-muted/15 dark:bg-slate-900/35 flex flex-col gap-3">
          
          <!-- Selected File indicator -->
          <div v-if="selectedFile" class="flex items-center justify-between p-2 bg-card border border-border rounded-lg">
            <div class="flex items-center gap-2 text-sm text-foreground">
              <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              <span>{{ selectedFile.name }} ({{ Math.round(selectedFile.size / 1024) }} KB)</span>
            </div>
            <button @click="selectedFile = null" class="text-muted-foreground hover:text-foreground">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Actions & Input box -->
          <div class="flex items-center gap-3">
            <!-- Attachment Button -->
            <input 
              ref="fileInput"
              type="file" 
              class="hidden" 
              @change="handleFileSelect"
              accept="image/*,video/*,audio/*,application/pdf"
            />
            <button 
              @click="triggerFileSelect"
              class="w-10 h-10 rounded-xl bg-card hover:bg-muted/30 border border-border flex items-center justify-center text-muted-foreground transition-all flex-shrink-0"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>

            <!-- Text Input -->
            <input 
              v-model="messageText"
              type="text" 
              placeholder="Write your message here..." 
              @keydown.enter="handleSend"
              class="flex-1 glass-input px-4 py-3 text-sm text-foreground bg-transparent"
            />

            <!-- Send button -->
            <button 
              @click="handleSend"
              class="px-5 h-10 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-opacity-95 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 flex-shrink-0"
            >
              <span>Send</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>
      </template>

    </div>

    <!-- Right Pane: Contact Profile & Ticketing -->
    <div 
      v-if="chatStore.activeChat && showRightSidebar"
      class="w-80 border-l border-border flex flex-col bg-muted/15 dark:bg-slate-900/35 transition-all overflow-y-auto"
    >
      
      <!-- General Info -->
      <div class="p-6 border-b border-border text-center flex flex-col items-center gap-3">
        <img :src="chatStore.activeChat.avatar" class="w-16 h-16 rounded-full border border-border bg-muted/20" />
        <div class="flex flex-col">
          <h3 class="text-base font-bold text-foreground">{{ chatStore.activeChat.fullName }}</h3>
          <span class="text-sm text-muted-foreground font-mono">{{ chatStore.activeChat.phone }}</span>
        </div>
      </div>

      <!-- Tag Management -->
      <div class="p-6 border-b border-border space-y-3">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider">Tags</h4>
        <div class="flex flex-wrap gap-1.5">
          <span 
            v-for="tag in chatStore.activeChat.tags" 
            :key="tag" 
            class="px-2 py-0.5 text-xs font-semibold rounded-md bg-muted/40 border border-border text-foreground"
          >
            {{ tag }}
          </span>
          <button class="px-2 py-0.5 text-xs font-bold rounded-md bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-all">
            + Add Tag
          </button>
        </div>
      </div>

      <!-- Ticketing Panel -->
      <div class="p-6 flex-1 space-y-4">
        <div class="flex justify-between items-center">
          <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Tickets</h4>
          <button 
            @click="isCreateTicketOpen = !isCreateTicketOpen"
            class="text-xs text-primary font-bold hover:underline"
          >
            {{ isCreateTicketOpen ? 'Cancel' : '+ New Ticket' }}
          </button>
        </div>

        <!-- Create Ticket Form Mock -->
        <div 
          v-if="isCreateTicketOpen"
          class="p-4 bg-muted/10 border border-border rounded-xl space-y-3"
        >
          <div class="flex flex-col gap-1">
            <label class="text-xs font-semibold text-muted-foreground">Subject</label>
            <input 
              v-model="ticketSubject"
              type="text" 
              placeholder="e.g. WABA OTP Issue"
              class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"
            />
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-xs font-semibold text-muted-foreground">Priority</label>
            <select 
              v-model="ticketPriority"
              class="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-foreground outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <button 
            @click="isCreateTicketOpen = false"
            class="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
          >
            Create Ticket
          </button>
        </div>

        <!-- Active Tickets List -->
        <div class="space-y-2.5">
          <!-- Placeholder Tickets -->
          <div class="p-3 bg-muted/20 border border-border rounded-xl flex flex-col gap-1.5 text-left">
            <div class="flex justify-between items-center">
              <span class="px-1.5 py-0.5 text-xs font-extrabold rounded bg-amber-500/10 text-amber-600 border border-amber-500/20 uppercase">Medium</span>
              <span class="text-xs text-muted-foreground">#TKT-1049</span>
            </div>
            <h5 class="text-sm font-semibold text-foreground truncate">WABA OTP Registration Issue</h5>
            <span class="text-xs text-muted-foreground">Assigned: Cs Agent 1</span>
          </div>
        </div>

      </div>

    </div>

  </div>
</template>
