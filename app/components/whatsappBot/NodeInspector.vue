<script setup lang="ts">
import type { Edge, Node } from '@vue-flow/core'
import { computed, ref, watch } from 'vue'
import type { BotNodeData } from './BotCustomNode.vue'

const props = defineProps<{
  selectedNode: Node<BotNodeData> | null
  nodes: Node<BotNodeData>[]
  edges: Edge[]
}>()

const emit = defineEmits<{
  updateContent: [content: string]
  updateData: [key: keyof BotNodeData, value: any]
  updateOption: [index: number, value: string]
  addOption: []
  removeOption: [index: number]
  addBranch: []
  updateBranch: [index: number, key: 'label' | 'value' | 'condition' | 'targetNode', value: string]
  removeBranch: [index: number]
  deleteNode: []
  close: []
}>()

const isAdvancedMode = ref(false)
const nodeType = computed(() => props.selectedNode?.data?.type || 'text')

const normalizedData = computed<BotNodeData>(() => {
  const data = props.selectedNode?.data || {} as BotNodeData

  if (data.bodyText && typeof data.bodyText === 'object') {
    const raw = data.bodyText

    return {
      ...data,
      messageType: raw.type,
      bodyText: raw.body?.text,
      footer: raw.footer?.text,
      header: raw.header,
      action: {
        ...raw.action,
        listButton: raw.action?.button,
        buttons: raw.action?.buttons?.map((b: any) => {
          if (b.type === 'reply' && b.reply)
            return b.reply
          return b
        }),
      },
    }
  }

  return data
})

function isNestedMode() {
  const data = props.selectedNode?.data
  return data?.bodyText && typeof data.bodyText === 'object'
}

function updateField(key: keyof BotNodeData, value: any) {
  if (isNestedMode()) {
    const data = props.selectedNode?.data
    const newBodyText = JSON.parse(JSON.stringify(data?.bodyText || {}))

    if (key === 'nodeCode' || key === 'isStart') {
      emit('updateData', key, value)
      return
    }

    if (key === 'messageType') {
      newBodyText.type = value
    } else if (key === 'bodyText') {
      if (!newBodyText.body) newBodyText.body = {}
      newBodyText.body.text = value
    } else if (key === 'footer') {
      if (typeof value === 'string' && value.length > 0)
        newBodyText.footer = { text: value }
      else delete newBodyText.footer
    } else if (key === 'header') {
      newBodyText.header = value
    }

    emit('updateData', 'bodyText', newBodyText)
  } else {
    emit('updateData', key, value)
  }
}

function updateNestedConfig(configKey: keyof BotNodeData, field: string, value: any) {
  const currentConfig = props.selectedNode?.data?.[configKey] || {}
  emit('updateData', configKey, { ...currentConfig, [field]: value })
}

function updateApiConfig(field: string, value: any) {
  updateNestedConfig('apiCallConfig', field, value)
}
function updateDbConfig(field: string, value: any) {
  updateNestedConfig('dbLookupConfig', field, value)
}
function updateHandoffConfig(field: string, value: any) {
  updateNestedConfig('handoffConfig', field, value)
}

function addHeader() {
  const headers = props.selectedNode?.data?.apiCallConfig?.headers || {}
  updateApiConfig('headers', { ...headers, '': '' })
}
function updateHeaderKey(oldKey: string, newKey: string, value: string) {
  const headers = { ...props.selectedNode?.data?.apiCallConfig?.headers }
  if (oldKey !== newKey) {
    delete headers[oldKey]
    headers[newKey] = value
  }
  updateApiConfig('headers', headers)
}
function updateHeaderValue(key: string, value: string) {
  const headers = { ...props.selectedNode?.data?.apiCallConfig?.headers }
  headers[key] = value
  updateApiConfig('headers', headers)
}
function removeHeader(key: string) {
  const headers = { ...props.selectedNode?.data?.apiCallConfig?.headers }
  delete headers[key]
  updateApiConfig('headers', headers)
}

function updateMessageConfig(field: string, value: any) {
  updateField(field as keyof BotNodeData, value)
}

function updateHeader(field: string, value: any) {
  const currentHeader = normalizedData.value.header || { type: 'text' }
  const newHeader = { ...currentHeader, [field]: value }

  if (isNestedMode()) {
    const bodyText = JSON.parse(JSON.stringify(props.selectedNode?.data?.bodyText || {}))
    bodyText.header = newHeader
    emit('updateData', 'bodyText', bodyText)
  } else {
    updateField('header', newHeader)
  }
}

function updateAction(field: string, value: any) {
  const currentAction = JSON.parse(JSON.stringify(normalizedData.value.action || {}))
  const newAction = { ...currentAction, [field]: value }
  saveAction(newAction)
}

function saveAction(actionData: any) {
  if (isNestedMode()) {
    const bodyText = JSON.parse(JSON.stringify(props.selectedNode?.data?.bodyText || {}))
    const mappedAction = { ...actionData }

    if (mappedAction.listButton) {
      mappedAction.button = mappedAction.listButton
      delete mappedAction.listButton
    }

    if (mappedAction.buttons && Array.isArray(mappedAction.buttons)) {
      mappedAction.buttons = mappedAction.buttons.map((b: any) => {
        if (b.type === 'reply') return b
        return { type: 'reply', reply: { id: b.id, title: b.title } }
      })
    }

    bodyText.action = mappedAction
    emit('updateData', 'bodyText', bodyText)
  } else {
    emit('updateData', 'action', actionData)
  }
}

function addButton() {
  const currentButtons = normalizedData.value.action?.buttons ? [...normalizedData.value.action.buttons] : []
  currentButtons.push({ id: generateSlugId('New Button', 'btn'), title: 'New Button' })
  updateAction('buttons', currentButtons)
}

function updateButton(index: number, key: string, value: string) {
  const currentButtons = [...(normalizedData.value.action?.buttons || [])]
  if (currentButtons[index]) {
    const oldTitle = currentButtons[index].title
    const oldId = currentButtons[index].id

    currentButtons[index] = { ...currentButtons[index], [key]: value }

    if (key === 'title' && value !== oldTitle) {
      const isDefaultId = !oldId || oldId.startsWith('btn_new_button_') || (oldId.startsWith('btn_') && oldId.length <= 15)
      if (isDefaultId)
        currentButtons[index].id = generateSlugId(value, 'btn')
    }

    updateAction('buttons', currentButtons)
  }
}

function removeButton(index: number) {
  const currentButtons = [...(normalizedData.value.action?.buttons || [])]
  currentButtons.splice(index, 1)
  updateAction('buttons', currentButtons)
}

function addListSection() {
  const currentSections = normalizedData.value.action?.sections ? [...normalizedData.value.action.sections] : []
  currentSections.push({ title: 'New Section', rows: [] })
  updateAction('sections', currentSections)
}

function updateListSection(index: number, key: string, value: string) {
  const currentSections = [...(normalizedData.value.action?.sections || [])]
  if (currentSections[index]) {
    (currentSections[index] as any)[key] = value
    updateAction('sections', currentSections)
  }
}

function removeListSection(index: number) {
  const currentSections = [...(normalizedData.value.action?.sections || [])]
  currentSections.splice(index, 1)
  updateAction('sections', currentSections)
}

const REGEX_PRESETS = [
  { title: 'Number Only (e.g. 1, 2, 42)', value: '^[0-9]+$' },
  { title: 'Single Digit (e.g. 1–9)', value: '^[1-9]$' },
  { title: 'Letters Only (A–Z, a–z)', value: '^[a-zA-Z]+$' },
  { title: 'Alphanumeric (Letters & Numbers)', value: '^[a-zA-Z0-9]+$' },
  { title: 'Phone Number Indonesia (e.g. 08xx)', value: '^(\\+62|62|0)8[0-9]{7,11}$' },
  { title: 'Email Address', value: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
  { title: 'Yes / No (y/n/Ya/Tidak)', value: '^(y|n|yes|no|Ya|Tidak)$' },
  { title: 'Any Text (Non-empty)', value: '^[\\s\\S]+$' },
  { title: '— Custom —', value: '__custom__' },
]

const validationPreset = ref<string>('')

watch(() => props.selectedNode?.id, () => {
  const pattern = props.selectedNode?.data?.inputValidation?.pattern
  if (!pattern) {
    validationPreset.value = ''
    return
  }
  const found = REGEX_PRESETS.find(p => p.value === pattern && p.value !== '__custom__')
  validationPreset.value = found ? found.value : '__custom__'
}, { immediate: true })

function onPresetChange(val: string) {
  validationPreset.value = val
  if (val !== '__custom__')
    updateNestedConfig('inputValidation', 'pattern', val)
}

const scanningButtons = ref(false)

watch(() => props.selectedNode?.id, () => {
  if (nodeType.value === 'wait_input') {
    scanningButtons.value = true
    setTimeout(() => {
      scanningButtons.value = false
    }, 800)
  }
})

watch(() => props.edges.length, () => {
  if (nodeType.value === 'wait_input') {
    scanningButtons.value = true
    setTimeout(() => {
      scanningButtons.value = false
    }, 500)
  }
})

function generateSlugId(title: string, prefix: string) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 10)
  const random = Math.random().toString(36).substring(2, 5)
  return `${prefix}_${slug}_${random}`
}

// List Row Helpers
function addListRow(sectionIndex: number) {
  const currentSections = JSON.parse(JSON.stringify(normalizedData.value.action?.sections || []))
  if (currentSections[sectionIndex]) {
    currentSections[sectionIndex].rows.push({ id: generateSlugId('New Option', 'row'), title: 'New Option', description: '' })
    updateAction('sections', currentSections)
  }
}

function updateListRow(sectionIndex: number, rowIndex: number, key: string, value: string) {
  const currentSections = JSON.parse(JSON.stringify(normalizedData.value.action?.sections || []))
  const row = currentSections[sectionIndex]?.rows[rowIndex]
  if (row) {
    const oldTitle = row.title
    const oldId = row.id

    row[key] = value

    if (key === 'title' && value !== oldTitle) {
      const isDefaultId = !oldId || oldId.startsWith('row_new_option_') || (oldId.startsWith('row_') && oldId.length <= 15)
      if (isDefaultId)
        row.id = generateSlugId(value, 'row')
    }

    updateAction('sections', currentSections)
  }
}

function removeListRow(sectionIndex: number, rowIndex: number) {
  const currentSections = JSON.parse(JSON.stringify(normalizedData.value.action?.sections || []))
  if (currentSections[sectionIndex]?.rows) {
    currentSections[sectionIndex].rows.splice(rowIndex, 1)
    updateAction('sections', currentSections)
  }
}

// Available Buttons & Targets
const availableButtons = computed(() => {
  if (nodeType.value !== 'wait_input' || !props.selectedNode)
    return []

  const incomingEdges = props.edges.filter(edge => edge.target === props.selectedNode?.id)
  const sourceNodes = incomingEdges.map(edge => props.nodes.find(node => node.id === edge.source))
  const items: { title: string; id: string }[] = []

  sourceNodes.forEach(node => {
    const data = node?.data
    if (!data) return

    if (data.action?.buttons) {
      data.action.buttons.forEach((b: any) => {
        if (b.id && b.title) items.push({ id: b.id, title: b.title })
      })
    }

    if (data.action?.sections) {
      data.action.sections.forEach((s: any) => {
        s.rows?.forEach((r: any) => {
          if (r.id && r.title) items.push({ id: r.id, title: r.title })
        })
      })
    }

    if (data.bodyText && typeof data.bodyText === 'object') {
      const nestedAction = data.bodyText.action
      if (nestedAction?.buttons) {
        nestedAction.buttons.forEach((b: any) => {
          const btn = b.reply || (b.id ? b : null)
          if (btn?.id && btn?.title) items.push({ id: btn.id, title: btn.title })
        })
      }
      if (nestedAction?.sections) {
        nestedAction.sections.forEach((s: any) => {
          s.rows?.forEach((r: any) => {
            if (r.id && r.title) items.push({ id: r.id, title: r.title })
          })
        })
      }
    }
  })

  return items
})

const availableTargetNodes = computed(() => {
  if (nodeType.value !== 'wait_input' || !props.selectedNode)
    return []

  const outgoingEdges = props.edges.filter(edge => edge.source === props.selectedNode?.id)
  const targets: { title: string; code: string }[] = []

  outgoingEdges.forEach(edge => {
    const targetNode = props.nodes.find(n => n.id === edge.target)
    if (targetNode?.data) {
      const code = targetNode.data.nodeCode || targetNode.data.label || targetNode.id
      if (code)
        targets.push({ code, title: targetNode.data.label || code })
    }
  })

  return targets
})
</script>

<template>
  <div class="w-80 h-full flex flex-col bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border-l border-slate-200/80 dark:border-slate-800/80 shadow-lg text-left select-none overflow-hidden">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex-shrink-0">
      <div class="flex items-center gap-2">
        <div class="flex items-center justify-center w-7 h-7 rounded-md bg-primary/10 text-primary flex-shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Properties
        </p>
      </div>

      <div class="flex items-center gap-1.5">
        <div v-if="selectedNode" class="flex items-center gap-1.5 bg-slate-200/50 dark:bg-slate-800/50 px-2 py-1 rounded-full">
          <span class="text-[10px] font-semibold text-slate-600 dark:text-slate-400">Advanced</span>
          <button
            @click="isAdvancedMode = !isAdvancedMode"
            class="relative inline-flex h-4 w-7 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
            :class="isAdvancedMode ? 'bg-primary' : 'bg-slate-350 dark:bg-slate-700'"
          >
            <span
              class="pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              :class="isAdvancedMode ? 'translate-x-3' : 'translate-x-0'"
            />
          </button>
        </div>

        <button
          v-if="selectedNode && selectedNode.id !== 'greeting'"
          type="button"
          class="flex items-center justify-center w-6 h-6 rounded-md hover:bg-rose-500/10 text-rose-500 transition-colors"
          title="Delete node"
          @click="emit('deleteNode')"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

        <button
          type="button"
          class="flex items-center justify-center w-6 h-6 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors"
          @click="emit('close')"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!selectedNode" class="flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center text-slate-400 dark:text-slate-600 mb-3">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      </div>
      <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-[200px]">
        Select a node on the canvas to configure its parameters
      </p>
    </div>

    <!-- Inspector Body -->
    <div v-else class="flex-grow overflow-y-auto p-4 space-y-4 custom-scroll text-slate-800 dark:text-slate-200">
      <!-- Node Metadata Badge -->
      <div class="flex items-center justify-between bg-slate-100/50 dark:bg-slate-850/50 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/30">
        <span class="text-[10px] font-bold uppercase tracking-wider text-primary">{{ nodeType }}</span>
        <span class="text-[9px] font-mono text-slate-500 dark:text-slate-400">ID: {{ selectedNode.id }}</span>
      </div>

      <!-- General Settings -->
      <div class="space-y-3">
        <div class="space-y-1">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Display Name</label>
          <input
            type="text"
            :value="normalizedData.label"
            @input="updateField('label', ($event.target as HTMLInputElement).value)"
            placeholder="e.g. Greeting Customer"
            class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
          />
          <p class="text-[10px] text-slate-400 dark:text-slate-500">Only visible inside this editor layout.</p>
        </div>

        <div class="space-y-1">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Internal Description</label>
          <textarea
            :value="normalizedData.description"
            @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
            placeholder="What does this node do?"
            rows="2"
            class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent leading-relaxed"
          ></textarea>
        </div>
      </div>

      <!-- Advanced Settings Area -->
      <div v-if="isAdvancedMode" class="bg-slate-100/35 dark:bg-slate-950/20 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/40 space-y-3">
        <p class="text-[10px] font-bold text-slate-550 dark:text-slate-450 uppercase tracking-wider">Technical Settings</p>
        
        <div class="space-y-1">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Unique Node Code</label>
          <input
            type="text"
            :value="normalizedData.nodeCode"
            @input="updateField('nodeCode', ($event.target as HTMLInputElement).value)"
            placeholder="e.g. greeting_msg"
            class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent font-mono"
          />
        </div>

        <div class="flex items-center justify-between p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/20">
          <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Set as Entry Point (Start)</span>
          <button
            @click="updateField('isStart', !normalizedData.isStart)"
            class="relative inline-flex h-4 w-7 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
            :class="normalizedData.isStart ? 'bg-emerald-500' : 'bg-slate-350 dark:bg-slate-700'"
          >
            <span
              class="pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              :class="normalizedData.isStart ? 'translate-x-3' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <hr class="border-slate-200/80 dark:border-slate-800/80" />

      <!-- API Configuration Panel -->
      <template v-if="nodeType === 'api_call'">
        <div v-if="!isAdvancedMode" class="border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-6 text-center space-y-2 bg-slate-50/20 dark:bg-slate-950/10">
          <p class="text-xs font-bold text-slate-750 dark:text-slate-200">API Integration</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Enable <strong>Advanced Mode</strong> to configure endpoints, methods, and header definitions.
          </p>
        </div>
        
        <template v-else>
          <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">API Call Config</p>
          
          <div class="space-y-3">
            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Method</label>
              <select
                :value="normalizedData.apiCallConfig?.method || 'GET'"
                @change="updateApiConfig('method', ($event.target as HTMLSelectElement).value)"
                class="w-full glass-input px-3 py-2 text-sm bg-white dark:bg-slate-900 text-foreground"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Endpoint URL</label>
              <input
                type="text"
                :value="normalizedData.apiCallConfig?.endpoint"
                @input="updateApiConfig('endpoint', ($event.target as HTMLInputElement).value)"
                placeholder="https://api.example.com/data"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Save Result Variable</label>
              <input
                type="text"
                :value="normalizedData.apiCallConfig?.resultVariable"
                @input="updateApiConfig('resultVariable', ($event.target as HTMLInputElement).value)"
                placeholder="e.g. api_result"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <!-- Headers configuration -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0">Headers</label>
                <button
                  type="button"
                  class="flex items-center gap-1 text-[10px] font-bold text-primary hover:underline"
                  @click="addHeader"
                >
                  + Add Header
                </button>
              </div>

              <div
                v-for="(val, key) in normalizedData.apiCallConfig?.headers"
                :key="key"
                class="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  :value="key"
                  @change="updateHeaderKey(key as unknown as string, ($event.target as HTMLInputElement).value, val as string)"
                  placeholder="Key"
                  class="flex-1 min-w-0 glass-input px-2 py-1 text-xs text-foreground bg-transparent"
                />
                <input
                  type="text"
                  :value="val"
                  @input="updateHeaderValue(key as unknown as string, ($event.target as HTMLInputElement).value)"
                  placeholder="Value"
                  class="flex-1 min-w-0 glass-input px-2 py-1 text-xs text-foreground bg-transparent"
                />
                <button
                  type="button"
                  class="w-6 h-6 flex items-center justify-center rounded hover:bg-rose-500/10 text-rose-500 flex-shrink-0"
                  @click="removeHeader(key as unknown as string)"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Body Template (JSON)</label>
              <textarea
                :value="normalizedData.apiCallConfig?.bodyTemplate"
                @input="updateApiConfig('bodyTemplate', ($event.target as HTMLTextAreaElement).value)"
                placeholder="{ 'key': 'value' }"
                rows="3"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent font-mono leading-relaxed"
              ></textarea>
            </div>
          </div>
        </template>
      </template>

      <!-- DB Query Panel -->
      <template v-if="nodeType === 'db_lookup'">
        <div v-if="!isAdvancedMode" class="border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-6 text-center space-y-2 bg-slate-50/20 dark:bg-slate-950/10">
          <p class="text-xs font-bold text-slate-750 dark:text-slate-200">Database Query</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Enable <strong>Advanced Mode</strong> to configure Mongo DB target collection queries.
          </p>
        </div>

        <template v-else>
          <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">DB Configuration</p>
          
          <div class="space-y-3">
            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Collection Name</label>
              <input
                type="text"
                :value="normalizedData.dbLookupConfig?.collection"
                @input="updateDbConfig('collection', ($event.target as HTMLInputElement).value)"
                placeholder="e.g. products"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Query (JSON)</label>
              <textarea
                :value="normalizedData.dbLookupConfig?.queryTemplate"
                @input="updateDbConfig('queryTemplate', ($event.target as HTMLTextAreaElement).value)"
                placeholder="{ 'category': 'shoes' }"
                rows="3"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent font-mono leading-relaxed"
              ></textarea>
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Save Target Variable</label>
              <input
                type="text"
                :value="normalizedData.dbLookupConfig?.resultVariable"
                @input="updateDbConfig('resultVariable', ($event.target as HTMLInputElement).value)"
                placeholder="e.g. query_result"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Select Fields (Comma separated)</label>
              <textarea
                :value="Array.isArray(normalizedData.dbLookupConfig?.selectFields) ? normalizedData.dbLookupConfig?.selectFields.join(', ') : ''"
                @input="updateDbConfig('selectFields', ($event.target as HTMLTextAreaElement).value.split(',').map((s: string) => s.trim()))"
                placeholder="name, email, phone"
                rows="2"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent leading-relaxed"
              ></textarea>
            </div>
          </div>
        </template>
      </template>

      <!-- Handoff to Agent Panel -->
      <template v-if="nodeType === 'handoff'">
        <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Agent Handoff</p>
        
        <div class="bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 p-3 rounded-xl flex gap-2.5 items-start text-xs mb-3">
          <svg class="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="leading-relaxed">
            Upon matching this node, the customer thread will be redirected to active human agent departments.
          </p>
        </div>

        <div class="space-y-3">
          <div class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Department ID <span class="opacity-60">(optional)</span></label>
            <input
              type="text"
              :value="normalizedData.handoffConfig?.departmentId"
              @input="updateHandoffConfig('departmentId', ($event.target as HTMLInputElement).value)"
              placeholder="e.g. customer-support"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Handoff Message <span class="opacity-60">(optional)</span></label>
            <textarea
              :value="normalizedData.handoffConfig?.message"
              @input="updateHandoffConfig('message', ($event.target as HTMLTextAreaElement).value)"
              placeholder="Connecting you to an agent..."
              rows="3"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent leading-relaxed"
            ></textarea>
          </div>

          <div class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Priority <span class="opacity-60">(optional)</span></label>
            <select
              :value="normalizedData.handoffConfig?.priority || 'normal'"
              @change="updateHandoffConfig('priority', ($event.target as HTMLSelectElement).value)"
              class="w-full glass-input px-3 py-2 text-sm bg-white dark:bg-slate-900 text-foreground"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
      </template>

      <!-- Message / End Configuration -->
      <template v-else-if="nodeType === 'message' || nodeType === 'end'">
        <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Message Configuration</p>
        
        <div class="space-y-3">
          <div v-if="nodeType === 'message'" class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Message Type</label>
            <select
              :value="normalizedData.messageType || 'text'"
              @change="updateMessageConfig('messageType', ($event.target as HTMLSelectElement).value)"
              class="w-full glass-input px-3 py-2 text-sm bg-white dark:bg-slate-900 text-foreground"
            >
              <option value="text">Text Message</option>
              <option value="button">Reply Buttons (max 2)</option>
              <option value="list">List Message (Any)</option>
              <option value="cta_url">Call To Action (URL)</option>
            </select>
          </div>

          <div v-if="nodeType === 'message'" class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Header Type <span class="opacity-60">(optional)</span></label>
            <select
              :value="normalizedData.header?.type || 'none'"
              @change="updateHeader('type', ($event.target as HTMLSelectElement).value)"
              class="w-full glass-input px-3 py-2 text-sm bg-white dark:bg-slate-900 text-foreground mb-2"
            >
              <option value="none">None</option>
              <option value="text">Text Header</option>
              <option value="image">Image Header</option>
              <option value="video">Video Header</option>
              <option value="document">Document Header</option>
            </select>

            <input
              v-if="normalizedData.header?.type === 'text'"
              type="text"
              :value="normalizedData.header?.text"
              @input="updateHeader('text', ($event.target as HTMLInputElement).value)"
              placeholder="Header text..."
              class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"
            />

            <input
              v-if="['image', 'video', 'document'].includes(normalizedData.header?.type || '')"
              type="text"
              :value="normalizedData.header?.mediaUrl"
              @input="updateHeader('mediaUrl', ($event.target as HTMLInputElement).value)"
              :placeholder="normalizedData.header?.type === 'document' ? 'https://example.com/file.pdf' : 'https://example.com/media.jpg'"
              class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Body Text</label>
            <textarea
              :value="normalizedData.bodyText || ''"
              @input="updateMessageConfig('bodyText', ($event.target as HTMLTextAreaElement).value)"
              placeholder="What should the bot say?"
              rows="3"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent leading-relaxed"
            ></textarea>
          </div>

          <div v-if="nodeType === 'message'" class="space-y-1">
            <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Footer Text <span class="opacity-60">(optional)</span></label>
            <input
              type="text"
              :value="normalizedData.footer"
              @input="updateMessageConfig('footer', ($event.target as HTMLInputElement).value)"
              placeholder="Footer text..."
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
            />
          </div>

          <!-- Message Type: Button Configs -->
          <div v-if="normalizedData.messageType === 'button'" class="pt-3 border-t border-slate-200/50 dark:border-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-350">Buttons</span>
              <button
                type="button"
                :disabled="(normalizedData.action?.buttons?.length || 0) >= 2"
                class="text-[10px] font-bold text-primary hover:underline disabled:opacity-40"
                @click="addButton"
              >
                + Add Button
              </button>
            </div>

            <div
              v-for="(btn, idx) in normalizedData.action?.buttons"
              :key="idx"
              class="p-3 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-850/40 rounded-xl space-y-2"
            >
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-500">Button {{ idx + 1 }}</span>
                <button
                  type="button"
                  class="text-rose-500 hover:text-rose-600"
                  @click="removeButton(idx)"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div class="space-y-1">
                <label class="text-[10px] font-bold text-slate-400">Title</label>
                <input
                  type="text"
                  :value="btn.title"
                  @input="updateButton(idx, 'title', ($event.target as HTMLInputElement).value)"
                  class="w-full glass-input px-2.5 py-1 text-xs text-foreground bg-transparent"
                />
              </div>

              <div class="space-y-1">
                <label class="text-[10px] font-bold text-slate-400">ID</label>
                <input
                  type="text"
                  :value="btn.id"
                  @input="updateButton(idx, 'id', ($event.target as HTMLInputElement).value)"
                  class="w-full glass-input px-2.5 py-1 text-xs text-foreground bg-transparent font-mono"
                />
              </div>
            </div>
          </div>

          <!-- Message Type: List Configs -->
          <div v-else-if="normalizedData.messageType === 'list'" class="pt-3 border-t border-slate-200/50 dark:border-slate-800/40 space-y-3">
            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Menu Button Text</label>
              <input
                type="text"
                :value="normalizedData.action?.listButton"
                @input="updateAction('listButton', ($event.target as HTMLInputElement).value)"
                placeholder="e.g. View Options"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-350">Sections</span>
              <button
                type="button"
                class="text-[10px] font-bold text-primary hover:underline"
                @click="addListSection"
              >
                + Add Section
              </button>
            </div>

            <div
              v-for="(section, sIdx) in normalizedData.action?.sections"
              :key="sIdx"
              class="p-3 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-850/40 rounded-xl space-y-3"
            >
              <div class="flex items-center gap-2">
                <input
                  type="text"
                  :value="section.title"
                  @input="updateListSection(sIdx, 'title', ($event.target as HTMLInputElement).value)"
                  placeholder="Section title"
                  class="flex-1 glass-input px-2.5 py-1.5 text-xs text-foreground bg-transparent font-semibold"
                />
                <button
                  type="button"
                  class="w-6 h-6 flex items-center justify-center rounded hover:bg-rose-500/10 text-rose-500 flex-shrink-0"
                  @click="removeListSection(sIdx)"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <!-- Rows list in section -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] font-bold text-slate-450 uppercase">Rows</span>
                  <button
                    type="button"
                    class="text-[9px] font-bold text-primary hover:underline"
                    @click="addListRow(sIdx)"
                  >
                    + Add Row
                  </button>
                </div>

                <div
                  v-for="(row, rIdx) in section.rows"
                  :key="rIdx"
                  class="p-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/50 rounded-lg space-y-2"
                >
                  <div class="flex items-center gap-2">
                    <input
                      type="text"
                      :value="row.title"
                      @input="updateListRow(sIdx, rIdx, 'title', ($event.target as HTMLInputElement).value)"
                      placeholder="Row Title"
                      class="flex-1 glass-input px-2 py-1 text-xs text-foreground bg-transparent font-medium"
                    />
                    <button
                      type="button"
                      class="text-rose-500 hover:text-rose-600"
                      @click="removeListRow(sIdx, rIdx)"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <input
                    type="text"
                    :value="row.description"
                    @input="updateListRow(sIdx, rIdx, 'description', ($event.target as HTMLInputElement).value)"
                    placeholder="Description"
                    class="w-full glass-input px-2 py-1 text-[11px] text-slate-600 dark:text-slate-400 bg-transparent"
                  />

                  <input
                    type="text"
                    :value="row.id"
                    @input="updateListRow(sIdx, rIdx, 'id', ($event.target as HTMLInputElement).value)"
                    placeholder="Row unique ID"
                    class="w-full glass-input px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400 bg-transparent font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Message Type: CTA URL Configs -->
          <div v-else-if="normalizedData.messageType === 'cta_url'" class="pt-3 border-t border-slate-200/50 dark:border-slate-800/40 space-y-3">
            <p class="text-xs font-bold text-slate-700 dark:text-slate-350">CTA URL Button</p>
            
            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Button Label</label>
              <input
                type="text"
                :value="normalizedData.action?.ctaUrl?.display_text"
                @input="updateAction('ctaUrl', { ...(normalizedData.action?.ctaUrl || {}), display_text: ($event.target as HTMLInputElement).value })"
                placeholder="Visit Website"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>

            <div class="space-y-1">
              <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">URL</label>
              <input
                type="text"
                :value="normalizedData.action?.ctaUrl?.url"
                @input="updateAction('ctaUrl', { ...(normalizedData.action?.ctaUrl || {}), url: ($event.target as HTMLInputElement).value })"
                placeholder="https://example.com"
                class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
              />
            </div>
          </div>
        </div>
      </template>

      <!-- Wait Input Routing Configs -->
      <template v-else-if="nodeType === 'wait_input'">
        <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Wait Input Logic</p>
        <p class="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
          Configure how matching user responses routes them to target nodes. Match values align with reply button/list row IDs.
        </p>

        <!-- Routing Rules -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-750 dark:text-slate-350">Routing Rules</span>
            <button
              type="button"
              class="text-[10px] font-bold text-primary hover:underline"
              @click="emit('addBranch')"
            >
              + Add Rule
            </button>
          </div>

          <div
            v-for="(branch, idx) in normalizedData.conditionBranches"
            :key="idx"
            class="p-3 bg-slate-55/50 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800/40 rounded-xl space-y-2.5"
          >
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-bold text-slate-500">Branch #{{ idx + 1 }}</span>
              <button
                type="button"
                class="text-rose-500 hover:text-rose-600"
                @click="emit('removeBranch', idx)"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-400">Condition</label>
              <select
                :value="branch.condition || 'user_input'"
                @change="emit('updateBranch', idx, 'condition', ($event.target as HTMLSelectElement).value)"
                class="w-full glass-input px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-foreground"
              >
                <option value="user_input">Equals Keyword</option>
                <option value="default">Default Fallback</option>
              </select>
            </div>

            <!-- Match Value: support list selection using dynamic parent buttons or simple input -->
            <div v-if="branch.condition !== 'default'" class="space-y-1">
              <label class="text-[10px] font-bold text-slate-400">Match Value</label>
              
              <!-- If we have buttons, show selection, else manual input -->
              <template v-if="availableButtons.length > 0">
                <select
                  :value="branch.value"
                  @change="emit('updateBranch', idx, 'value', ($event.target as HTMLSelectElement).value)"
                  class="w-full glass-input px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-foreground"
                >
                  <option value="">-- Choose Button/Row --</option>
                  <option
                    v-for="b in availableButtons"
                    :key="b.id"
                    :value="b.id"
                  >
                    {{ b.title }} ({{ b.id }})
                  </option>
                </select>
              </template>
              <input
                v-else
                type="text"
                :value="branch.value"
                @input="emit('updateBranch', idx, 'value', ($event.target as HTMLInputElement).value)"
                placeholder="e.g. btn_my_option_xyz"
                class="w-full glass-input px-2.5 py-1 text-xs text-foreground bg-transparent font-mono"
              />
              <p class="text-[9px] text-slate-400 dark:text-slate-500">
                Type or select matching interaction ID.
              </p>
            </div>

            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-400">Target Node Code</label>
              <!-- Target Node dropdown -->
              <select
                :value="branch.targetNode"
                @change="emit('updateBranch', idx, 'targetNode', ($event.target as HTMLSelectElement).value)"
                class="w-full glass-input px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-foreground font-mono"
              >
                <option value="">-- Select Target --</option>
                <option
                  v-for="n in nodes"
                  :key="n.id"
                  :value="n.data?.nodeCode || n.id"
                >
                  {{ n.data?.label || n.id }} ({{ n.data?.nodeCode || n.id }})
                </option>
              </select>
            </div>
          </div>

          <div
            v-if="!normalizedData.conditionBranches?.length"
            class="text-center p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400 dark:text-slate-500"
          >
            No routing rules. The default outgoing connection edge will be used.
          </div>
        </div>

        <hr class="border-slate-200/80 dark:border-slate-800/80" />

        <!-- Input Validation -->
        <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Input Validation</p>

        <div class="space-y-3">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400">Preset Validation Pattern</label>
            <select
              :value="validationPreset || '__custom__'"
              @change="onPresetChange(($event.target as HTMLSelectElement).value)"
              class="w-full glass-input px-3 py-2 text-sm bg-white dark:bg-slate-900 text-foreground"
            >
              <option
                v-for="preset in REGEX_PRESETS"
                :key="preset.value"
                :value="preset.value"
              >
                {{ preset.title }}
              </option>
            </select>
          </div>

          <div
            v-if="validationPreset === '__custom__' || validationPreset === ''"
            class="space-y-1"
          >
            <label class="text-[10px] font-bold text-slate-400">Custom Regex Pattern</label>
            <input
              type="text"
              :value="normalizedData.inputValidation?.pattern"
              @input="updateNestedConfig('inputValidation', 'pattern', ($event.target as HTMLInputElement).value)"
              placeholder="e.g. ^[1-2]$"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent font-mono"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400">Error Reply Message</label>
            <input
              type="text"
              :value="normalizedData.inputValidation?.errorMessage"
              @input="updateNestedConfig('inputValidation', 'errorMessage', ($event.target as HTMLInputElement).value)"
              placeholder="Invalid input. Please choose again."
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400">Save Answer As (Variable)</label>
            <input
              type="text"
              :value="normalizedData.inputValidation?.saveAs"
              @input="updateNestedConfig('inputValidation', 'saveAs', ($event.target as HTMLInputElement).value)"
              placeholder="e.g. choice"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent font-mono"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400">Max Validation Retries</label>
            <input
              type="number"
              :value="normalizedData.inputValidation?.retryCount"
              @input="updateNestedConfig('inputValidation', 'retryCount', Number(($event.target as HTMLInputElement).value))"
              placeholder="3"
              class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent"
            />
          </div>
        </div>
      </template>

      <!-- Standard Default Catch All -->
      <template v-else>
        <div class="space-y-1">
          <label class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Message Content</label>
          <textarea
            :value="normalizedData.content || ''"
            @input="emit('updateContent', ($event.target as HTMLTextAreaElement).value)"
            placeholder="Type value..."
            rows="4"
            class="w-full glass-input px-3 py-2 text-sm text-foreground bg-transparent leading-relaxed"
          ></textarea>
          <p class="text-[10px] text-slate-400 dark:text-slate-500">
            This node type has limited interactive configuration variables.
          </p>
        </div>
      </template>
    </div>
  </div>
</template>
