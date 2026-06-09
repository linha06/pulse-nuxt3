<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: boolean
  nodes: any[]
  startNodeCode: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const simulator = useBotSimulator()
const userInput = ref('')
const chatLogsRef = ref<HTMLElement | null>(null)

// Grouped messages for date separators
const groupedMessages = computed(() => {
  const groups: { date: string; displayDate: string; messages: any[] }[] = []

  simulator.history.value.forEach(msg => {
    const dateKey = new Date(msg.time).toDateString()
    let group = groups.find(g => g.date === dateKey)

    if (!group) {
      group = {
        date: dateKey,
        displayDate: formatDisplayDate(msg.time),
        messages: [],
      }
      groups.push(group)
    }
    group.messages.push(msg)
  })

  return groups
})

function formatDisplayDate(dateStr: string) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)

  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString())
    return 'Hari Ini'
  if (date.toDateString() === yesterday.toDateString())
    return 'Kemarin'

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Auto-scroll to bottom
watch(() => simulator.history.value.length, () => {
  nextTick(() => {
    if (chatLogsRef.value) {
      chatLogsRef.value.scrollTop = chatLogsRef.value.scrollHeight
    }
  })
}, { deep: true })

// Start simulator when modal opens
watch(() => props.modelValue, isOpen => {
  if (isOpen) {
    simulator.start(props.nodes, props.startNodeCode)
  }
})

function handleSendMessage() {
  if (!userInput.value.trim() || simulator.isProcessing.value)
    return
  simulator.sendInput(userInput.value)
  userInput.value = ''
}

function handleInteractiveAction(title: string, id: string) {
  if (simulator.isProcessing.value)
    return
  simulator.sendInput(title, id)
}

function close() {
  emit('update:modelValue', false)
}

function resetSession() {
  simulator.start(props.nodes, props.startNodeCode)
}

function getDisplayTime(time: string) {
  const date = new Date(time)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const formattedBodyText = (text: string | null) => {
  if (!text) return ''
  return text
    .replace(/\*([^* \n]+)\*/g, '<strong>$1</strong>')
    .replace(/_([^_ \n]+)_/g, '<em>$1</em>')
    .replace(/~([^~ \n]+)~/g, '<del>$1</del>')
}
</script>

<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-opacity"
  >
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col h-[600px]">
      <!-- Header -->
      <div class="px-4 py-3 bg-primary text-white flex-shrink-0 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div class="text-left leading-tight">
            <h4 class="text-sm font-bold">Bot Simulator</h4>
            <p class="text-[10px] opacity-80">Testing: {{ startNodeCode }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            @click="resetSession"
            title="Reset Session"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18v3" />
            </svg>
          </button>
          <button
            type="button"
            class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            @click="close"
            title="Close Simulator"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Chat Log Area -->
      <div
        ref="chatLogsRef"
        class="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950/40 custom-scroll"
      >
        <div
          v-for="group in groupedMessages"
          :key="group.date"
          class="space-y-4"
        >
          <!-- Date Separator -->
          <div class="flex justify-center my-3">
            <span class="px-3 py-1 rounded-full text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold shadow-sm">
              {{ group.displayDate }}
            </span>
          </div>

          <div
            v-for="msg in group.messages"
            :key="msg.id"
            class="space-y-2"
          >
            <!-- System message -->
            <div
              v-if="msg.type === 'system'"
              class="flex justify-center"
            >
              <span class="px-2.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 text-[10px] border border-slate-200/30 font-mono">
                {{ msg.message }}
              </span>
            </div>

            <!-- User/Bot Message bubble -->
            <div
              v-else
              class="flex items-start gap-2"
              :class="msg.isSent ? 'flex-row-reverse' : 'flex-row'"
            >
              <!-- Avatar for Bot -->
              <div
                v-if="!msg.isSent"
                class="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center flex-shrink-0 mt-0.5"
              >
                <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>

              <!-- Content bubble -->
              <div
                class="max-w-[75%] flex flex-col text-left"
                :class="msg.isSent ? 'items-end' : 'items-start'"
              >
                <div
                  class="p-2.5 rounded-2xl shadow-sm text-sm border leading-relaxed"
                  :class="[
                    msg.isSent
                      ? 'bg-primary border-primary/10 text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 text-slate-800 dark:text-slate-100 rounded-tl-none'
                  ]"
                >
                  <!-- Text -->
                  <div class="whitespace-pre-wrap" v-html="formattedBodyText(msg.message)"></div>

                  <!-- Bot Interactive Button elements inside simulator -->
                  <div v-if="!msg.isSent && msg.interactiveData" class="mt-2.5 space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2 text-slate-800 dark:text-slate-200">
                    <!-- Reply Buttons -->
                    <template v-if="msg.interactiveData.type === 'button' && msg.interactiveData.action?.buttons">
                      <div class="flex flex-col gap-1">
                        <button
                          v-for="b in msg.interactiveData.action.buttons"
                          :key="b.reply?.id || b.id"
                          type="button"
                          class="w-full text-center px-3 py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10 dark:bg-primary/10 dark:hover:bg-primary/20 text-primary text-xs font-bold border border-primary/20 transition-all"
                          @click="handleInteractiveAction(b.reply?.title || b.title, b.reply?.id || b.id)"
                        >
                          {{ b.reply?.title || b.title }}
                        </button>
                      </div>
                    </template>

                    <!-- List Sections -->
                    <template v-else-if="msg.interactiveData.type === 'list' && msg.interactiveData.action?.sections">
                      <div class="space-y-2">
                        <div
                          v-for="sec in msg.interactiveData.action.sections"
                          :key="sec.title"
                          class="space-y-1"
                        >
                          <p class="text-[9px] font-bold text-slate-450 uppercase tracking-wider pl-1 mb-1">{{ sec.title }}</p>
                          <button
                            v-for="r in sec.rows"
                            :key="r.id"
                            type="button"
                            class="w-full text-left px-3 py-2 rounded-lg bg-slate-100/60 dark:bg-slate-850/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/40 transition-colors flex flex-col"
                            @click="handleInteractiveAction(r.title, r.id)"
                          >
                            <span class="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">{{ r.title }}</span>
                            <span v-if="r.description" class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{{ r.description }}</span>
                          </button>
                        </div>
                      </div>
                    </template>

                    <!-- CTA URL -->
                    <template v-else-if="msg.interactiveData.type === 'cta_button' && msg.interactiveData.action?.parameters">
                      <a
                        :href="msg.interactiveData.action.parameters.url"
                        target="_blank"
                        class="w-full text-center block px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200/80 dark:border-slate-800/80 transition-colors"
                      >
                        🔗 {{ msg.interactiveData.action.parameters.display_text || 'Link' }}
                      </a>
                    </template>
                  </div>
                </div>

                <!-- Footer Time -->
                <span class="text-[9px] text-slate-400 dark:text-slate-500 mt-1 px-1">
                  {{ getDisplayTime(msg.time) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Processing loading bot typing indicator -->
        <div v-if="simulator.isProcessing.value" class="flex items-start gap-2">
          <div class="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div class="max-w-[70%]">
            <div class="py-2.5 px-4 rounded-2xl rounded-tl-none border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex items-center gap-1">
              <span class="w-1.5 h-1.5 bg-slate-500 dark:bg-slate-400 rounded-full animate-bounce duration-1000"></span>
              <span class="w-1.5 h-1.5 bg-slate-500 dark:bg-slate-400 rounded-full animate-bounce duration-1000 [animation-delay:0.2s]"></span>
              <span class="w-1.5 h-1.5 bg-slate-500 dark:bg-slate-400 rounded-full animate-bounce duration-1000 [animation-delay:0.4s]"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Simulator Input Footer -->
      <div class="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 flex gap-2 flex-shrink-0">
        <input
          v-model="userInput"
          type="text"
          placeholder="Ketik pesan..."
          @keydown.enter="handleSendMessage"
          :disabled="simulator.isProcessing.value"
          class="flex-1 glass-input px-3.5 py-1.5 text-sm text-foreground bg-transparent"
        />
        <button
          type="button"
          @click="handleSendMessage"
          :disabled="!userInput.trim() || simulator.isProcessing.value"
          class="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-opacity-95 shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
