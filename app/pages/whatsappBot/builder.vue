<script setup lang="ts">
import { ref, onMounted, computed, markRaw } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Background } from '@vue-flow/background'
import { type Edge, type Node, VueFlow, useVueFlow } from '@vue-flow/core'

import BotCustomNode from '~/components/whatsappBot/BotCustomNode.vue'
import NodePalette from '~/components/whatsappBot/NodePalette.vue'
import NodeInspector from '~/components/whatsappBot/NodeInspector.vue'
import BotTestModal from '~/components/whatsappBot/BotTestModal.vue'
import { BOT_TEMPLATES, type BotTemplate } from '~/utils/botTemplates'
import { normalizeBotScheduleConfig } from '~/utils/botSchedule'

const route = useRoute()
const router = useRouter()

const botId = ref<string>('')
const botName = ref('')
const botCode = ref('')
const botActive = ref(true)
const botWabaId = ref('')
const startNodeCode = ref('')
const selectedBot = ref<any>(null)

const { onConnect, addEdges, addNodes, screenToFlowCoordinate, removeNodes, removeEdges, setNodes, setEdges, zoomIn, zoomOut, fitView } = useVueFlow()

const nodes = ref<Node<any>[]>([])
const edges = ref<Edge[]>([])
const selectedNodeId = ref<string | null>(null)
const nodeIdCounter = ref(1)

const isLoading = ref(false)
const isSaving = ref(false)
const isInitializing = ref(true)

// Layout State
const showPalette = ref(true)
const showInspector = ref(true)
const showTemplatesDialog = ref(false)
const showTestModal = ref(false)

const PALETTE_ITEMS: Record<string, { label: string; description: string }> = {
  message: { label: 'Text Message', description: 'Send a message' },
  wait_input: { label: 'Wait Input', description: 'Capture user response' },
  api_call: { label: 'API Call', description: 'External API' },
  db_lookup: { label: 'DB Lookup', description: 'Query MongoDB' },
  handoff: { label: 'Handoff', description: 'Transfer to Agent' },
  end: { label: 'End Screen', description: 'Finish bot' },
}

const nodeTypes: any = {
  custom: markRaw(BotCustomNode),
}

const fetchBot = async () => {
  const id = route.query.id as string
  if (!id) {
    alert('No Bot ID specified. Redirecting to list.')
    router.replace('/whatsappBot')
    return
  }
  botId.value = id
  isLoading.value = true
  isInitializing.value = true
  try {
    const res = await api.get(`/waba/bots/${id}`)
    const bot = res.data?.data || res.data || {}
    selectedBot.value = bot
    botName.value = bot.name || ''
    botCode.value = bot.code || ''
    botActive.value = bot.isActive ?? true
    botWabaId.value = bot.waba?.id || bot.waba?._id || bot.waba || ''
    startNodeCode.value = bot.startNodeCode || ''
    
    transformApiToVueFlow(bot.nodes || [], bot.startNodeCode)
  } catch (err) {
    console.error('Failed to fetch bot details', err)
    alert('Failed to load bot details.')
  } finally {
    isLoading.value = false
    isInitializing.value = false
  }
}

function transformApiToVueFlow(apiNodes: any[], startNode?: string) {
  if (!apiNodes || apiNodes.length === 0) return

  const newNodes: Node<any>[] = []
  const newEdges: Edge[] = []
  const codeToIdMap = new Map<string, string>()

  apiNodes.forEach(node => {
    const id = node._id || node.id || `node-${node.code}`
    codeToIdMap.set(node.code, id)

    let type = 'message'
    if (node.nodeType === 'end') type = 'end'
    else if (node.nodeType === 'handoff') type = 'handoff'
    else if (node.nodeType === 'db_lookup') type = 'db_lookup'
    else if (node.nodeType === 'api_call') type = 'api_call'
    else if (node.nodeType === 'wait_input') type = 'wait_input'

    let options: string[] | undefined
    let conditionBranches: any[] | undefined

    if (type === 'wait_input') {
      conditionBranches = node.nextNodes
        .map((n: any) => {
          const rawMatch = n.matchValue
          const matchStr = rawMatch && typeof rawMatch === 'object'
            ? (rawMatch as any).value ?? ''
            : (rawMatch as string) ?? ''

          const matchLabel = rawMatch && typeof rawMatch === 'object'
            ? (rawMatch as any).title ?? matchStr
            : matchStr

          return {
            label: matchLabel || 'Option',
            value: matchStr,
            condition: n.condition,
            targetNode: n.targetNode,
            matchVariable: n.matchVariable,
          }
        })
    } else {
      options = node.nextNodes
        .filter((n: any) => n.matchValue)
        .map((n: any) => n.matchValue as string)
    }

    const bodyTextObj = Array.isArray(node.bodyText) ? node.bodyText[0] : node.bodyText

    newNodes.push({
      id,
      type: 'custom',
      position: node.position || { x: Math.random() * 200, y: Math.random() * 200 },
      data: {
        label: node.name,
        description: node.description,
        type,
        content: node.messageTemplate || (node.nodeType === 'handoff' ? node.handoffConfig?.message : undefined),
        options: options && options.length > 0 ? options : undefined,
        conditionBranches,
        nodeCode: node.code,
        isStart: startNode ? node.code === startNode : false,
        apiCallConfig: node.apiCallConfig,
        dbLookupConfig: node.dbLookupConfig,
        handoffConfig: node.handoffConfig,
        inputValidation: node.inputValidation,
        messageType: (bodyTextObj as any)?.type === 'cta_button' ? 'cta_url' : ((bodyTextObj as any)?.type || 'text'),
        bodyText: bodyTextObj?.body?.text || node.messageTemplate,
        header: bodyTextObj?.header,
        footer: bodyTextObj?.footer?.text,
        action: {
          buttons: bodyTextObj?.action?.buttons?.map((b: any) => ({
            id: b.reply.id,
            title: b.reply.title,
            targetNode: node.nextNodes?.find((n: any) => n.matchValue === b.reply.id)?.targetNode,
          })),
          sections: bodyTextObj?.action?.sections?.map((s: any) => ({
             title: s.title,
             rows: s.rows.map((r: any) => ({
                id: r.id,
                title: r.title,
                description: r.description,
                targetNode: node.nextNodes?.find((n: any) => n.matchValue === r.id)?.targetNode,
             })),
          })),
          listButton: bodyTextObj?.action?.button,
          ctaUrl: bodyTextObj?.action?.name === 'cta_url'
            ? {
               display_text: bodyTextObj?.action?.parameters?.display_text,
               url: bodyTextObj?.action?.parameters?.url,
            }
            : undefined,
        },
      },
    })
  })

  apiNodes.forEach(node => {
    const sourceId = codeToIdMap.get(node.code)
    if (!sourceId || !node.nextNodes) return

    node.nextNodes.forEach((next: any) => {
      const targetId = codeToIdMap.get(next.targetNode)
      if (!targetId) return

      newEdges.push({
        id: `edge-${sourceId}-${targetId}-${Math.random()}`,
        source: sourceId,
        target: targetId,
        sourceHandle: 'source-default',
        label: next.matchValue || '',
        animated: true,
      })
    })
  })

  nodes.value = newNodes
  edges.value = newEdges
  setNodes(newNodes)
  setEdges(newEdges)
}

function generateNodeCode(label: string): string {
  return `${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Math.random().toString(36).substring(2, 7)}`
}

function transformNodeToApiNode(node: any, idToCodeMap: Map<string, string>, allEdges: Edge[]): any {
  const code = idToCodeMap.get(node.id)!
  const outgoingEdges = allEdges.filter(e => e.source === node.id)
  const nodeData = (node.data || {})

  let nextNodes: any[] = []

  if (nodeData.type === 'wait_input') {
    nextNodes = outgoingEdges.map(edge => {
      const targetCode = idToCodeMap.get(edge.target) || ''
      let condition = 'default'
      let matchValue: string | undefined

      if (nodeData.conditionBranches) {
        const branch = nodeData.conditionBranches.find((b: any) => b.targetNode === targetCode)
        if (branch) {
          condition = branch.condition || 'user_input'
          const raw = branch.value
          matchValue = raw && typeof raw === 'object' ? (raw as any).value ?? '' : raw ?? ''
        }
      }

      const nextNode: any = {
        condition,
        matchValue,
        targetNode: targetCode,
      }

      if (nodeData.conditionBranches) {
        const branch = nodeData.conditionBranches.find((b: any) => b.targetNode === targetCode)
        if (branch && branch.matchVariable)
          nextNode.matchVariable = branch.matchVariable
      }

      return nextNode
    })
  } else if (nodeData.type === 'message') {
    nextNodes = outgoingEdges.map(edge => {
      const targetCode = idToCodeMap.get(edge.target) || ''
      return {
        condition: 'default',
        matchValue: (edge.label as string) || '',
        targetNode: targetCode,
      }
    })
  } else {
    nextNodes = outgoingEdges.map(edge => {
      const targetCode = idToCodeMap.get(edge.target) || ''
      return {
        condition: 'default',
        targetNode: targetCode,
      }
    })
  }

  const nodeLabel = nodeData.label || 'Node'

  let nodeType = 'message'
  if (nodeData.type === 'end') nodeType = 'end'
  else if (nodeData.type === 'api_call') nodeType = 'api_call'
  else if (nodeData.type === 'db_lookup') nodeType = 'db_lookup'
  else if (nodeData.type === 'handoff') nodeType = 'handoff'
  else if (nodeData.type === 'wait_input') nodeType = 'wait_input'

  const baseNode: any = {
    code,
    name: nodeLabel,
    position: node.position,
    description: nodeData.description,
    nodeType,
    messageTemplate: nodeData.content,
    nextNodes,
    apiCallConfig: nodeData.apiCallConfig,
    dbLookupConfig: nodeData.dbLookupConfig,
    handoffConfig: nodeData.handoffConfig,
    inputValidation: nodeData.inputValidation,
  }

  if (nodeType === 'message' || nodeType === 'end') {
    const action: any = {}
    if (nodeData.messageType === 'button' && nodeData.action?.buttons) {
      action.buttons = nodeData.action.buttons.map((b: any) => ({
        type: 'reply',
        reply: { id: b.id, title: b.title },
      }))
    } else if (nodeData.messageType === 'list' && nodeData.action?.sections) {
      action.button = nodeData.action.listButton || 'Menu'
      action.sections = nodeData.action.sections.map((s: any) => ({
        title: s.title,
        rows: s.rows.map((r: any) => ({ id: r.id, title: r.title, description: r.description })),
      }))
    } else if (nodeData.messageType === 'cta_url' && nodeData.action?.ctaUrl) {
      action.name = 'cta_url'
      action.parameters = {
        display_text: nodeData.action.ctaUrl.display_text,
        url: nodeData.action.ctaUrl.url,
      }
    }

    const bodyText: any = {
      type: nodeData.messageType === 'cta_url' ? 'cta_button' : (nodeData.messageType || 'text'),
      body: { text: nodeData.bodyText || nodeData.content || '' },
    }

    if (nodeData.header?.type) bodyText.header = nodeData.header
    if (nodeData.footer) bodyText.footer = { text: nodeData.footer }
    if (Object.keys(action).length > 0) bodyText.action = action

    baseNode.bodyText = bodyText
  }

  return baseNode
}

const apiNodes = computed<any[]>(() => {
  const idToCodeMap = new Map<string, string>()
  const nodesList = nodes.value

  nodesList.forEach(node => {
    const data = node.data || {}
    const code = data.nodeCode || generateNodeCode(data.label)
    idToCodeMap.set(node.id, code)
  })

  return nodesList.map(node => transformNodeToApiNode(node, idToCodeMap, edges.value))
})

const currentStartNodeCode = computed(() => {
  const startNode = nodes.value.find(n => n.data?.isStart)
  if (startNode) return startNode.data?.nodeCode
  return apiNodes.value[0]?.code || ''
})

const selectedNode = computed(() => {
  return nodes.value.find(n => n.id === selectedNodeId.value) || null
})

// Connection Handler
onConnect(params => {
  addEdges([params])
})

// Click handlers
function onNodeClick({ node }: { node: Node }) {
  selectedNodeId.value = node.id
}
function onPaneClick() {
  selectedNodeId.value = null
}

// Drag & Drop
function onDragStart(event: DragEvent, type: string) {
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/vueflow', type)
    event.dataTransfer.effectAllowed = 'move'
  }
}
function onDragOver(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}
function onDrop(event: DragEvent) {
  const type = event.dataTransfer?.getData('application/vueflow')
  if (!type) return

  const position = screenToFlowCoordinate({ x: event.clientX, y: event.clientY })
  const paletteItem = PALETTE_ITEMS[type]

  const newNode: Node = {
    id: `node-${Date.now()}-${nodeIdCounter.value++}`,
    type: 'custom',
    position,
    data: {
      label: paletteItem?.label || 'Node',
      description: paletteItem?.description,
      type: type,
      content: (type === 'message' || type === 'end') ? 'New Message' : undefined,
    },
  }

  addNodes([newNode])
}

// Updating Inspector Fields
function handleUpdateData(key: string, value: any) {
  if (!selectedNodeId.value) return
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node) {
    if (!node.data) node.data = {}
    node.data[key] = value

    if (key === 'isStart' && value === true) {
      nodes.value.forEach(n => {
        if (n.id !== node.id && n.data)
          n.data.isStart = false
      })
    }
  }
}

function handleUpdateContent(content: string) {
  handleUpdateData('content', content)
}

function handleUpdateOption(index: number, value: string) {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node?.data?.options) node.data.options[index] = value
}

function handleAddOption() {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node) {
    if (!node.data) node.data = {}
    if (!node.data.options) node.data.options = []
    node.data.options.push(`Option ${node.data.options.length + 1}`)
  }
}

function handleRemoveOption(index: number) {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node?.data?.options) node.data.options.splice(index, 1)
}

function handleAddBranch() {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node) {
    if (!node.data) node.data = {}
    if (!node.data.conditionBranches) node.data.conditionBranches = []

    if (node.data.conditionBranches.length === 0) {
      node.data.conditionBranches.push({ label: 'Yes', value: 'true', condition: 'user_input' })
      node.data.conditionBranches.push({ label: 'No', value: 'false', condition: 'user_input' })
    } else {
      node.data.conditionBranches.push({ label: 'New Option', value: 'option', condition: 'user_input' })
    }
  }
}

function handleUpdateBranch(index: number, key: 'label' | 'value' | 'condition' | 'targetNode', value: any) {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node && node.data?.conditionBranches?.[index]) {
    node.data.conditionBranches[index][key] = value
  }
}

function handleRemoveBranch(index: number) {
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node && node.data?.conditionBranches) {
    node.data.conditionBranches.splice(index, 1)
  }
}

function deleteNode() {
  if (!selectedNodeId.value) return
  const node = nodes.value.find(n => n.id === selectedNodeId.value)
  if (node?.data?.isStart) {
    alert('Cannot delete Start Node')
    return
  }
  removeNodes([selectedNodeId.value])
  selectedNodeId.value = null
}

function onEdgeContextMenu(event: any) {
  event.event.preventDefault()
  removeEdges([event.edge.id])
}

// Templates Handling
function applyTemplate(template: BotTemplate) {
  if (nodes.value.length > 0) {
    if (!confirm('Loading a template will replace your current flow. Continue?'))
      return
  }
  nodes.value = []
  edges.value = []

  setTimeout(() => {
    transformApiToVueFlow(template.data.nodes, 'greeting')
    fitView()
    showTemplatesDialog.value = false
  }, 100)
}

// API Save
const saveFlow = async () => {
  isSaving.value = true
  try {
    const payload = {
      name: botName.value,
      code: botCode.value,
      isActive: botActive.value,
      startNodeCode: currentStartNodeCode.value || (apiNodes.value[0]?.code || ''),
      waba: botWabaId.value,
      nodes: apiNodes.value,
      sessionConfig: selectedBot.value?.sessionConfig || { timeoutMinutes: 30, maxIdleMinutes: 5, idleMessage: 'Timeout' },
      scheduleConfig: normalizeBotScheduleConfig(selectedBot.value?.scheduleConfig),
      fallbackConfig: selectedBot.value?.fallbackConfig || { unknownInputMessage: 'Unknown', maxRetries: 3, fallbackNodeCode: 'end' },
    }

    await api.put(`/waba/bots/${botId.value}`, payload)
    alert('Flow saved successfully!')
  } catch (err: any) {
    console.error('Failed to save bot flow', err)
    alert(err.response?.data?.message || err.message || 'Failed to save flow.')
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  fetchBot()
})
</script>

<template>
  <div class="h-[calc(100vh-6.5rem)] flex flex-col gap-4 text-slate-800 dark:text-slate-100 relative">
    
    <!-- Topbar Header Panel -->
    <div class="glass-panel px-6 py-3.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
      <div class="text-left">
        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <span>Bot Builder: {{ botName || 'Loading...' }}</span>
          <span
            v-if="botCode"
            class="px-2 py-0.5 rounded text-[10px] font-mono border bg-slate-100/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800"
          >
            {{ botCode }}
          </span>
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Configure visual flow chart logic and properties.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <!-- Load template button -->
        <button
          type="button"
          @click="showTemplatesDialog = true"
          class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          Load Template
        </button>

        <!-- Test flow button -->
        <button
          v-if="apiNodes.length > 0"
          type="button"
          @click="showTestModal = true"
          class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
        >
          <svg class="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
          </svg>
          Test Flow
        </button>

        <!-- Save button -->
        <button
          @click="saveFlow"
          :disabled="isSaving"
          class="px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-opacity-90 transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-primary/15"
        >
          <span v-if="isSaving" class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Save Flow
        </button>

        <NuxtLink
          to="/whatsappBot"
          class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-900/60 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Back
        </NuxtLink>
      </div>
    </div>

    <!-- Main Builder Canvas Panel Area -->
    <div class="flex-1 flex gap-4 overflow-hidden relative">
      <!-- Left sidebar components palette -->
      <NodePalette
        v-show="showPalette"
        @drag-start="onDragStart"
        @close="showPalette = false"
        class="flex-shrink-0"
      />

      <!-- Empty state instruction dialog overlay -->
      <div
        v-if="nodes.length === 0 && !isLoading && !isInitializing"
        class="absolute inset-0 z-20 flex items-center justify-center bg-white/90 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl"
      >
        <div class="text-center p-6 max-w-sm space-y-4">
          <div class="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-md">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div class="space-y-1">
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-100">Build Your First Bot</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              Your canvas is currently empty. Drag components from the left panel or click load template to begin.
            </p>
          </div>
          <button
            type="button"
            @click="showTemplatesDialog = true"
            class="w-full py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-opacity-95 shadow-lg shadow-primary/10 transition-all"
          >
            Choose a Preset Template
          </button>
        </div>
      </div>

      <!-- Center Flow chart workspace canvas -->
      <div
        class="flex-1 h-full rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden relative bg-slate-50/20 dark:bg-slate-950/20"
        @drop="onDrop"
        @dragover="onDragOver"
      >
        <VueFlow
          v-model:nodes="nodes"
          v-model:edges="edges"
          :node-types="nodeTypes"
          :default-zoom="1.2"
          :min-zoom="0.2"
          :max-zoom="4"
          fit-view-on-init
          class="h-full w-full"
          @edge-context-menu="onEdgeContextMenu"
          @node-click="onNodeClick"
          @pane-click="onPaneClick"
        >
          <Background pattern-color="rgba(128,128,128,0.15)" :gap="16" />

          <!-- Floating control panels overlaying on canvas (bottom left) -->
          <div class="absolute bottom-4 left-4 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              @click="() => zoomIn()"
              class="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-md"
              title="Zoom In"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
            <button
              type="button"
              @click="() => zoomOut()"
              class="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-md"
              title="Zoom Out"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15" />
              </svg>
            </button>
            <button
              type="button"
              @click="() => fitView()"
              class="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-md"
              title="Fit View"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75v4.5m0-4.5h-4.5m4.5 0L15 9m5.25 11.25v-4.5m0 4.5h-4.5m4.5 0L15 15" />
              </svg>
            </button>
          </div>

          <!-- Open components button overlay (top left) if closed -->
          <div v-if="!showPalette" class="absolute top-4 left-4 z-10">
            <button
              type="button"
              @click="showPalette = true"
              class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold flex items-center gap-1 shadow-md hover:bg-opacity-95 transition-all"
              title="Show Components"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Menu
            </button>
          </div>

          <!-- Open properties button overlay (top right) if closed -->
          <div v-if="!showInspector" class="absolute top-4 right-4 z-10">
            <button
              type="button"
              @click="showInspector = true"
              class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold flex items-center gap-1 shadow-md hover:bg-opacity-95 transition-all"
              title="Show Inspector"
            >
              Properties
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </VueFlow>
      </div>

      <!-- Right properties sidebar inspector -->
      <NodeInspector
        v-show="showInspector"
        :selected-node="selectedNode"
        :nodes="nodes"
        :edges="edges"
        @update-content="handleUpdateContent"
        @update-data="handleUpdateData"
        @update-option="handleUpdateOption"
        @add-option="handleAddOption"
        @remove-option="handleRemoveOption"
        @add-branch="handleAddBranch"
        @update-branch="handleUpdateBranch"
        @remove-branch="handleRemoveBranch"
        @delete-node="deleteNode"
        @close="showInspector = false"
        class="flex-shrink-0"
      />
    </div>

    <!-- Templates dialog selection box overlay -->
    <div
      v-if="showTemplatesDialog"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-opacity"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col h-[400px]">
        <!-- Title bar -->
        <div class="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <span class="text-sm font-bold text-slate-850 dark:text-slate-100">Load Preset Bot Template</span>
          <button
            type="button"
            class="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            @click="showTemplatesDialog = false"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Dialog scroll body -->
        <div class="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4 custom-scroll">
          <button
            v-for="t in BOT_TEMPLATES"
            :key="t.name"
            type="button"
            @click="applyTemplate(t)"
            class="text-left p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 hover:border-primary/50 hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-all flex items-start gap-3.5"
          >
            <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg v-if="t.icon === 'plane'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A1 1 0 014.28 2.1l16.143 8.072a1 1 0 010 1.78L4.28 20.02a1 1 0 01-1.011-1.026L6 12zm0 0h6.5" />
              </svg>
              <svg v-else-if="t.icon === 'heart'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">{{ t.name }}</h4>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">{{ t.description }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Play/Simulate Flow dialog modal -->
    <BotTestModal
      v-model="showTestModal"
      :nodes="apiNodes"
      :start-node-code="currentStartNodeCode"
    />

  </div>
</template>

<style>
@import "@vue-flow/core/dist/style.css";
@import "@vue-flow/core/dist/theme-default.css";

.vue-flow__node-custom {
  padding: 0;
  background: transparent;
  border: none;
}
.vue-flow__edge-textbg {
  fill: var(--background);
}
.vue-flow__edge-text {
  fill: var(--foreground);
  font-size: 10px;
  font-weight: 600;
}
</style>
