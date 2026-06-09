<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import { computed } from 'vue'

export interface BotNodeData {
  label: string
  icon?: string
  description?: string
  content?: string
  footerContent?: string
  headerType?: 'NONE' | 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT'
  headerContent?: string
  options?: string[]
  type?: 'message' | 'end' | 'start' | 'api_call' | 'db_lookup' | 'handoff' | 'wait_input'
  nodeCode?: string
  inputValidation?: { pattern: string; errorMessage: string; retryCount: number; saveAs: string }
  apiCallConfig?: any
  dbLookupConfig?: any
  handoffConfig?: any
  conditionBranches?: { label: string; value: string; condition?: string; targetNode?: string; matchVariable?: string }[]

  // Message Config
  messageType?: 'text' | 'button' | 'list' | 'cta_url'
  bodyText?: string | any
  header?: { type: 'text' | 'image' | 'video' | 'document'; text?: string; mediaUrl?: string }
  footer?: string
  action?: {
    buttons?: { id: string; title: string; targetNode?: string }[]
    listButton?: string
    sections?: { title: string; rows: { id: string; title: string; description?: string; targetNode?: string }[] }[]
    ctaUrl?: { display_text: string; url: string }
  }
  isStart?: boolean
}

const props = defineProps<{
  id: string
  data: BotNodeData
  selected?: boolean
}>()

const isStartNode = computed(() => props.data.isStart)
</script>

<template>
  <div class="relative">
    <!-- Input Handle (Target) -->
    <Handle
      v-if="!isStartNode"
      type="target"
      :position="Position.Top"
      class="custom-handle !w-3 !h-3 !bg-primary !border-2 !border-white dark:!border-slate-900 !rounded-full"
    />

    <!-- Node Card -->
    <div
      class="w-52 rounded-xl border p-3 shadow-md backdrop-blur-md transition-all text-left"
      :class="[
        isStartNode
          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
          : selected
            ? 'border-primary/80 bg-primary/10 text-primary dark:text-primary-foreground'
            : 'border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200'
      ]"
    >
      <div class="flex items-center gap-2 mb-1">
        <!-- Icons -->
        <span class="flex-shrink-0">
          <svg v-if="data.type === 'message'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <svg v-else-if="data.type === 'wait_input'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 11H3m18 0h-6M9 7H3m18 0h-6m-6 8H3m18 0h-6M9 19H3m18 0h-6" />
          </svg>
          <svg v-else-if="data.type === 'api_call'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <svg v-else-if="data.type === 'db_lookup'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
          <svg v-else-if="data.type === 'handoff'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M21 3L3 21m1.414-1.414l2.829-2.829M3 3l12 12" />
          </svg>
          <svg v-else-if="data.type === 'end'" class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <svg v-else class="w-5 h-5 text-current" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <h4 class="text-xs font-bold truncate flex-1 uppercase tracking-wider text-slate-900 dark:text-white">
          {{ data.label }}
        </h4>
      </div>
      <p class="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
        {{ data.nodeCode || id }}
      </p>
      <p class="text-[11px] mt-1 text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
        {{ data.description || 'No description' }}
      </p>
    </div>

    <!-- Output Handle (Source) -->
    <Handle
      v-if="data.type !== 'end'"
      id="source-default"
      type="source"
      :position="Position.Bottom"
      class="custom-handle !w-3 !h-3 !bg-primary !border-2 !border-white dark:!border-slate-900 !rounded-full"
    />
  </div>
</template>

<style scoped>
.custom-handle {
  transition: transform 0.1s ease-in-out;
}
.custom-handle:hover {
  transform: scale(1.3);
}
</style>
