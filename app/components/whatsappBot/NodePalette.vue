<script setup lang="ts">
interface PaletteItem {
  type: string
  label: string
  icon: string
  description: string
}

const emit = defineEmits<{
  dragStart: [event: DragEvent, type: string]
  close: []
}>()

const paletteItems: PaletteItem[] = [
  { type: 'message', label: 'Text Message', icon: 'message', description: 'Send a message' },
  { type: 'wait_input', label: 'Wait Input', icon: 'keyboard', description: 'Capture user response' },
  { type: 'api_call', label: 'API Call', icon: 'api', description: 'External API' },
  { type: 'db_lookup', label: 'DB Lookup', icon: 'database', description: 'Query MongoDB' },
  { type: 'handoff', label: 'Handoff', icon: 'headset', description: 'Transfer to Agent' },
  { type: 'end', label: 'End Screen', icon: 'end', description: 'Finish bot' },
]

function onDragStart(event: DragEvent, type: string) {
  emit('dragStart', event, type)
}
</script>

<template>
  <div class="w-64 h-full flex flex-col bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border-r border-slate-200/80 dark:border-slate-800/80 shadow-lg select-none">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex-shrink-0">
      <div class="flex items-center gap-3">
        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary flex-shrink-0">
          <!-- Grid Icon SVG -->
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </div>
        <div class="text-left">
          <p class="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider leading-tight">
            Components
          </p>
          <p class="text-[10px] text-slate-500 dark:text-slate-400">
            Drag to canvas
          </p>
        </div>
      </div>

      <button
        type="button"
        class="flex items-center justify-center w-6 h-6 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors"
        @click="emit('close')"
      >
        <!-- X Icon SVG -->
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Body / Draggable List -->
    <div class="flex-1 overflow-y-auto p-4 space-y-2.5">
      <p class="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase text-left pl-1">
        Bot Nodes
      </p>

      <div
        v-for="item in paletteItems"
        :key="item.type"
        class="flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800/40 bg-white/80 dark:bg-slate-950/40 cursor-grab hover:border-primary/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all select-none hover:translate-x-1 duration-150 active:cursor-grabbing text-left"
        draggable="true"
        @dragstart="onDragStart($event, item.type)"
      >
        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary flex-shrink-0">
          <svg v-if="item.icon === 'message'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <svg v-else-if="item.icon === 'keyboard'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 11H3m18 0h-6M9 7H3m18 0h-6m-6 8H3m18 0h-6M9 19H3m18 0h-6" />
          </svg>
          <svg v-else-if="item.icon === 'api'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <svg v-else-if="item.icon === 'database'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
          <svg v-else-if="item.icon === 'headset'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M21 3L3 21m1.414-1.414l2.829-2.829M3 3l12 12" />
          </svg>
          <svg v-else-if="item.icon === 'end'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
            {{ item.label }}
          </p>
          <p class="text-[10px] text-slate-500 dark:text-slate-400">
            {{ item.description }}
          </p>
        </div>

        <!-- Drag handle indicator -->
        <div class="text-slate-350 dark:text-slate-600">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 5a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>
