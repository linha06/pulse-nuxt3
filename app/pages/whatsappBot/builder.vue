<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

const route = useRoute()
const router = useRouter()

const botId = ref<string>('')
const botName = ref('')
const botCode = ref('')
const botActive = ref(true)
const botWabaId = ref('')
const startNodeCode = ref('')

const flowNodes = ref<any[]>([])
const selectedNodeId = ref<string | null>(null)
const isLoading = ref(false)
const isSaving = ref(false)

// Simulator State
const simMessages = ref<Array<{ text: string; isSent: boolean; time: string }>>([
  { text: 'Hello! Welcome to the bot simulator. Click "Save & Run" or select a starting node, then type messages to test the logic.', isSent: false, time: '11:10 PM' }
])
const testInput = ref('')

const fetchBot = async () => {
  const id = route.query.id as string
  if (!id) {
    alert('No Bot ID specified. Redirecting to list.')
    router.replace('/whatsappBot')
    return
  }
  botId.value = id
  isLoading.value = true
  try {
    const res = await api.get(`/waba/bots/${id}`)
    const bot = res.data?.data || res.data || {}
    botName.value = bot.name || ''
    botCode.value = bot.code || ''
    botActive.value = bot.isActive ?? true
    botWabaId.value = bot.waba?.id || bot.waba?._id || bot.waba || ''
    startNodeCode.value = bot.startNodeCode || ''
    
    const rawNodes = bot.nodes || []
    flowNodes.value = rawNodes.map((n: any) => ({
      id: n.id || n._id || `n-${n.code}`,
      code: n.code,
      name: n.name,
      nodeType: n.nodeType || 'message',
      description: n.description || '',
      messageTemplate: n.messageTemplate || n.bodyText?.body?.text || '',
      nextNodes: n.nextNodes || [],
      // For editing buttons
      buttons: n.bodyText?.action?.buttons?.map((b: any) => ({
        id: b.reply?.id || b.id,
        title: b.reply?.title || b.title,
        targetNode: n.nextNodes?.find((next: any) => next.matchValue === (b.reply?.id || b.id))?.targetNode || ''
      })) || []
    }))
    
    if (flowNodes.value.length > 0 && !selectedNodeId.value) {
      selectedNodeId.value = flowNodes.value[0].id
    }
  } catch (err) {
    console.error('Failed to fetch bot details', err)
    alert('Failed to load bot details. Loading default template.')
    flowNodes.value = [
      { id: 'n1', code: 'greeting', name: 'Welcome Message', nodeType: 'message', messageTemplate: 'Hello! Welcome to our service. How can we help you today?', nextNodes: [{ condition: 'default', targetNode: 'wait_reply' }], buttons: [] },
      { id: 'n2', code: 'wait_reply', name: 'Wait Keyword', nodeType: 'wait_input', messageTemplate: '', nextNodes: [{ condition: 'user_input', matchValue: 'info', targetNode: 'info_node' }, { condition: 'user_input', matchValue: 'cs', targetNode: 'cs_handoff' }], buttons: [] },
      { id: 'n3', code: 'info_node', name: 'Show Info', nodeType: 'message', messageTemplate: 'We integrate WABA, Telegram, and Email into a single fast dashboard!', nextNodes: [], buttons: [] },
      { id: 'n4', code: 'cs_handoff', name: 'Transfer Agent', nodeType: 'handoff', messageTemplate: 'Connecting you to a live customer support representative...', nextNodes: [], buttons: [] }
    ]
    selectedNodeId.value = 'n1'
  } finally {
    isLoading.value = false
  }
}

const selectedNode = computed(() => {
  return flowNodes.value.find(n => n.id === selectedNodeId.value) || null
})

const addNode = () => {
  const code = `node_${Math.random().toString(36).substring(2, 7)}`
  const newNode = {
    id: `n-${Date.now()}`,
    code,
    name: `New Action Node`,
    nodeType: 'message',
    description: '',
    messageTemplate: 'Enter your response message text here...',
    nextNodes: [],
    buttons: []
  }
  flowNodes.value.push(newNode)
  selectedNodeId.value = newNode.id
}

const deleteNode = (id: string) => {
  if (flowNodes.value.length <= 1) {
    alert('You must have at least one node in the bot flow.')
    return
  }
  if (!confirm('Are you sure you want to delete this node?')) return
  flowNodes.value = flowNodes.value.filter(n => n.id !== id)
  if (selectedNodeId.value === id) {
    selectedNodeId.value = flowNodes.value[0].id
  }
}

// Add/Remove Branch
const addBranch = (node: any) => {
  if (!node.nextNodes) node.nextNodes = []
  node.nextNodes.push({
    condition: 'user_input',
    matchValue: 'keyword',
    targetNode: ''
  })
}

const removeBranch = (node: any, index: number) => {
  node.nextNodes.splice(index, 1)
}

// Add/Remove Quick Reply Buttons
const addButton = (node: any) => {
  if (!node.buttons) node.buttons = []
  if (node.buttons.length >= 3) {
    alert('WhatsApp templates/messages support up to 3 quick reply buttons.')
    return
  }
  node.buttons.push({
    id: `btn_${Math.random().toString(36).substring(2, 7)}`,
    title: 'New Button',
    targetNode: ''
  })
}

const removeButton = (node: any, index: number) => {
  node.buttons.splice(index, 1)
}

const saveFlow = async () => {
  isSaving.value = true
  try {
    // Reconstruct payload
    const payloadNodes = flowNodes.value.map(n => {
      // Map buttons to nextNodes if type is message and has buttons
      let nextNodes = [...(n.nextNodes || [])]
      if (n.nodeType === 'message' && n.buttons && n.buttons.length > 0) {
        nextNodes = n.buttons.map((b: any) => ({
          condition: 'default',
          matchValue: b.id,
          targetNode: b.targetNode
        }))
      }
      
      const bodyText: any = {
        type: n.buttons?.length > 0 ? 'button' : 'text',
        body: { text: n.messageTemplate || '' }
      }
      if (n.buttons?.length > 0) {
        bodyText.action = {
          buttons: n.buttons.map((b: any) => ({
            type: 'reply',
            reply: { id: b.id, title: b.title }
          }))
        }
      }

      return {
        code: n.code,
        name: n.name,
        nodeType: n.nodeType,
        description: n.description,
        messageTemplate: n.messageTemplate,
        nextNodes,
        bodyText
      }
    })

    const payload = {
      name: botName.value,
      code: botCode.value,
      isActive: botActive.value,
      waba: botWabaId.value,
      startNodeCode: startNodeCode.value || (payloadNodes[0]?.code || ''),
      nodes: payloadNodes,
      sessionConfig: { timeoutMinutes: 30, maxIdleMinutes: 5, idleMessage: 'Session expired.' },
      fallbackConfig: { unknownInputMessage: 'Sorry, keyword not recognized.', maxRetries: 3, fallbackNodeCode: 'end' }
    }

    await api.put(`/waba/bots/${botId.value}`, payload)
    
    // Simulate updating simulator
    simMessages.value.push({
      text: '🤖 System: Flow saved successfully! Simulator restarted.',
      isSent: false,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })

    alert('Flow saved successfully!')
  } catch (err: any) {
    console.error('Failed to save bot flow', err)
    alert(err.response?.data?.message || err.message || 'Failed to save flow.')
  } finally {
    isSaving.value = false
  }
}

// Simulator Interactive Logic using current nodes flow
const currentSimNodeCode = ref('')

const handleSimulatorSend = () => {
  if (!testInput.value.trim()) return
  const text = testInput.value.trim()
  
  simMessages.value.push({
    text,
    isSent: true,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  })
  
  testInput.value = ''

  setTimeout(() => {
    // If we don't have a current node, start from startNodeCode
    let nodeCode = currentSimNodeCode.value || startNodeCode.value || flowNodes.value[0]?.code
    let currentNode = flowNodes.value.find(n => n.code === nodeCode)
    
    if (!currentNode) {
      simMessages.value.push({
        text: '🤖 Bot offline or no start node configured.',
        isSent: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })
      return
    }

    // Process user input matching for next nodes
    let nextNodeCode = ''
    if (currentNode.nodeType === 'wait_input') {
      const match = currentNode.nextNodes.find((n: any) => 
        text.toLowerCase().includes(n.matchValue?.toLowerCase())
      )
      if (match) {
        nextNodeCode = match.targetNode
      } else {
        // Fallback default catch-all
        const defaultMatch = currentNode.nextNodes.find((n: any) => n.condition === 'default')
        nextNodeCode = defaultMatch?.targetNode || ''
      }
    } else if (currentNode.nodeType === 'message' && currentNode.buttons?.length > 0) {
      // Button click simulation (user typed the button title/id)
      const matchedBtn = currentNode.buttons.find((b: any) => 
        text.toLowerCase() === b.title.toLowerCase() || text.toLowerCase() === b.id.toLowerCase()
      )
      if (matchedBtn) {
        nextNodeCode = matchedBtn.targetNode
      }
    } else {
      // Standard messages just move to their single default targetNode
      const def = currentNode.nextNodes?.[0]
      nextNodeCode = def?.targetNode || ''
    }

    if (nextNodeCode) {
      const nextNode = flowNodes.value.find(n => n.code === nextNodeCode)
      if (nextNode) {
        currentNode = nextNode
        currentSimNodeCode.value = nextNode.code
      }
    }

    // Construct response text
    let reply = ''
    if (currentNode.nodeType === 'handoff') {
      reply = `☎️ [AGENT HANDOFF]\n${currentNode.messageTemplate || 'Connecting you to a customer support agent. Please wait...'}`
      currentSimNodeCode.value = '' // Reset simulator flow
    } else if (currentNode.nodeType === 'message') {
      reply = currentNode.messageTemplate || 'No message text defined.'
      if (currentNode.buttons && currentNode.buttons.length > 0) {
        reply += '\n\nButtons:\n' + currentNode.buttons.map((b: any) => `🔘 [${b.title}]`).join('\n')
      }
    } else if (currentNode.nodeType === 'wait_input') {
      reply = currentNode.messageTemplate || 'Please select an option.'
      if (currentNode.nextNodes && currentNode.nextNodes.length > 0) {
        reply += '\n\nKeywords: ' + currentNode.nextNodes.map((n: any) => `"${n.matchValue}"`).join(', ')
      }
    } else {
      reply = `🤖 Bot is currently at node: [${currentNode.name}] (${currentNode.nodeType})`
    }

    simMessages.value.push({
      text: reply,
      isSent: false,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })

    setTimeout(() => {
      const scrollEl = document.getElementById('sim-chat-area')
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight
    }, 50)

  }, 800)
}

onMounted(() => {
  fetchBot()
})
</script>

<template>
  <div class="h-[calc(100vh-8rem)] flex gap-6">
    <!-- Left Panel: Nodes List -->
    <div class="w-80 glass-panel p-4 rounded-2xl flex flex-col gap-4 flex-shrink-0">
      <div class="flex justify-between items-center border-b border-border pb-2.5">
        <div>
          <h3 class="text-xs font-bold text-foreground uppercase tracking-wider">Bot Flow Nodes</h3>
          <p class="text-[10px] text-muted-foreground">List of conversational steps</p>
        </div>
        <button 
          @click="addNode" 
          class="px-2 py-1 bg-primary text-white text-[10px] font-bold rounded-lg hover:bg-opacity-95 transition-all"
        >
          + Add Node
        </button>
      </div>

      <!-- Scrollable list -->
      <div class="flex-1 overflow-y-auto space-y-2">
        <button 
          v-for="node in flowNodes" 
          :key="node.id"
          @click="selectedNodeId = node.id"
          class="w-full text-left p-3 rounded-xl border transition-all text-xs flex flex-col gap-1.5"
          :class="[
            selectedNodeId === node.id 
              ? 'border-primary bg-primary/5' 
              : 'border-border bg-card/45 hover:border-muted'
          ]"
        >
          <div class="flex justify-between items-center w-full">
            <span class="font-bold text-foreground truncate max-w-[150px]">{{ node.name }}</span>
            <span 
              class="px-1.5 py-0.5 text-[8px] font-extrabold rounded-md uppercase border"
              :class="{
                'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20': node.nodeType === 'trigger' || node.nodeType === 'wait_input',
                'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20': node.nodeType === 'message',
                'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20': node.nodeType === 'handoff',
                'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20': node.nodeType === 'end'
              }"
            >
              {{ node.nodeType }}
            </span>
          </div>
          <span class="text-[10px] text-muted-foreground font-mono">Code: {{ node.code }}</span>
          <p class="text-[10px] text-muted-foreground truncate w-full" v-if="node.messageTemplate">
            {{ node.messageTemplate }}
          </p>
        </button>
      </div>
    </div>

    <!-- Center Canvas: Node Inspector & Flow Settings -->
    <div class="flex-1 glass-panel p-6 rounded-2xl flex flex-col gap-6 relative overflow-hidden">
      <div class="flex justify-between items-center border-b border-border pb-4">
        <div>
          <h2 class="text-sm font-bold text-foreground">Bot Config: {{ botName }}</h2>
          <p class="text-xs text-muted-foreground">Configure the selected node properties and connections.</p>
        </div>
        <div class="flex gap-2">
          <button 
            @click="saveFlow"
            :disabled="isSaving"
            class="px-4 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-opacity-90 transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
          >
            <span v-if="isSaving" class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Save & Run Flow
          </button>
          <NuxtLink to="/whatsappBot" class="px-4 py-1.5 bg-muted/40 hover:bg-muted/60 dark:bg-slate-900 border border-border text-foreground text-xs font-semibold rounded-lg transition-colors">
            Back
          </NuxtLink>
        </div>
      </div>

      <div v-if="isLoading" class="flex-1 flex items-center justify-center text-xs text-muted-foreground">
        Loading bot flow parameters...
      </div>

      <div v-else-if="selectedNode" class="flex-1 overflow-y-auto space-y-6 text-left max-w-2xl">
        <!-- Node General -->
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Node Name</label>
            <input v-model="selectedNode.name" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Node Code (Unique ID)</label>
            <input v-model="selectedNode.code" type="text" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent font-mono" />
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-muted-foreground uppercase">Node Type</label>
            <select v-model="selectedNode.nodeType" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-card">
              <option value="message">Message Response</option>
              <option value="wait_input">Wait User Input / Keyword Trigger</option>
              <option value="handoff">Agent Handoff</option>
              <option value="end">End Screen</option>
            </select>
          </div>
          <div class="space-y-1 flex items-center pt-5">
            <label class="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" :checked="startNodeCode === selectedNode.code" @change="startNodeCode = selectedNode.code" class="rounded border-border text-primary w-4 h-4" />
              <span class="text-xs text-foreground font-semibold">Set as Starting Node</span>
            </label>
          </div>
        </div>

        <!-- Node Message Template -->
        <div class="space-y-1.5" v-if="selectedNode.nodeType !== 'api_call'">
          <label class="text-[10px] font-bold text-muted-foreground uppercase">
            {{ selectedNode.nodeType === 'handoff' ? 'Handoff Alert Message' : 'Message Response Text' }}
          </label>
          <textarea v-model="selectedNode.messageTemplate" rows="4" class="w-full glass-input px-3 py-2 text-xs text-foreground bg-transparent leading-relaxed" placeholder="Type the WhatsApp response text here..."></textarea>
        </div>

        <!-- Node Quick Reply Buttons (only if type is message) -->
        <div class="space-y-3 pt-4 border-t border-border" v-if="selectedNode.nodeType === 'message'">
          <div class="flex justify-between items-center">
            <h4 class="text-xs font-bold text-foreground">Interactive Quick Reply Buttons</h4>
            <button @click="addButton(selectedNode)" class="text-[10px] text-primary font-bold hover:underline">+ Add Button</button>
          </div>
          
          <div class="space-y-2">
            <div v-for="(btn, bIdx) in selectedNode.buttons" :key="btn.id" class="flex gap-3 items-center bg-muted/10 p-3 rounded-xl border border-border/40">
              <div class="flex-1 space-y-1">
                <label class="text-[9px] font-bold text-muted-foreground uppercase">Button Text</label>
                <input v-model="btn.title" type="text" class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-transparent" />
              </div>
              <div class="flex-1 space-y-1">
                <label class="text-[9px] font-bold text-muted-foreground uppercase">Target Node</label>
                <select v-model="btn.targetNode" class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-card">
                  <option value="">End Conversation</option>
                  <option v-for="n in flowNodes.filter(x => x.id !== selectedNode.id)" :key="n.code" :value="n.code">
                    {{ n.name }} ({{ n.code }})
                  </option>
                </select>
              </div>
              <button @click="removeButton(selectedNode, bIdx)" class="text-rose-500 hover:text-rose-600 text-xs font-bold pt-4">Delete</button>
            </div>
          </div>
        </div>

        <!-- Wait Input Branches -->
        <div class="space-y-3 pt-4 border-t border-border" v-if="selectedNode.nodeType === 'wait_input'">
          <div class="flex justify-between items-center">
            <h4 class="text-xs font-bold text-foreground">Branching Conditions</h4>
            <button @click="addBranch(selectedNode)" class="text-[10px] text-primary font-bold hover:underline">+ Add Keyword Branch</button>
          </div>

          <div class="space-y-2">
            <div v-for="(branch, bIdx) in selectedNode.nextNodes" :key="bIdx" class="flex gap-3 items-center bg-muted/10 p-3 rounded-xl border border-border/40">
              <div class="w-24 space-y-1">
                <label class="text-[9px] font-bold text-muted-foreground uppercase">Condition</label>
                <select v-model="branch.condition" class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-card">
                  <option value="user_input">Equals Keyword</option>
                  <option value="default">Default Fallback</option>
                </select>
              </div>
              <div class="flex-1 space-y-1" v-if="branch.condition !== 'default'">
                <label class="text-[9px] font-bold text-muted-foreground uppercase">Matching Keyword</label>
                <input v-model="branch.matchValue" type="text" class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-transparent" />
              </div>
              <div class="flex-1 space-y-1">
                <label class="text-[9px] font-bold text-muted-foreground uppercase">Target Node</label>
                <select v-model="branch.targetNode" class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-card">
                  <option value="">End Conversation</option>
                  <option v-for="n in flowNodes.filter(x => x.id !== selectedNode.id)" :key="n.code" :value="n.code">
                    {{ n.name }} ({{ n.code }})
                  </option>
                </select>
              </div>
              <button @click="removeBranch(selectedNode, bIdx)" class="text-rose-500 hover:text-rose-600 text-xs font-bold pt-4">Delete</button>
            </div>
          </div>
        </div>

        <!-- Normal next node mapping for message nodes with NO buttons, and handoff nodes -->
        <div class="space-y-3 pt-4 border-t border-border" v-if="selectedNode.nodeType !== 'wait_input' && (!selectedNode.buttons || selectedNode.buttons.length === 0)">
          <h4 class="text-xs font-bold text-foreground">Next Action</h4>
          <div class="grid grid-cols-2 gap-4 bg-muted/10 p-3 rounded-xl border border-border/40">
            <div class="space-y-1">
              <label class="text-[9px] font-bold text-muted-foreground uppercase">Target Node</label>
              <select 
                :value="selectedNode.nextNodes?.[0]?.targetNode || ''" 
                @change="selectedNode.nextNodes = $event.target.value ? [{ condition: 'default', targetNode: $event.target.value }] : []"
                class="w-full glass-input px-2.5 py-1 text-[11px] text-foreground bg-card"
              >
                <option value="">End Conversation</option>
                <option v-for="n in flowNodes.filter(x => x.id !== selectedNode.id)" :key="n.code" :value="n.code">
                  {{ n.name }} ({{ n.code }})
                </option>
              </select>
            </div>
            <div class="pt-5 text-[10px] text-muted-foreground leading-relaxed flex items-center">
              Automatically proceed to this node after the message is sent.
            </div>
          </div>
        </div>

        <!-- Danger zone -->
        <div class="pt-6 border-t border-border flex justify-end">
          <button 
            @click="deleteNode(selectedNode.id)"
            class="px-4 py-2 border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold rounded-xl transition-all"
          >
            Delete Selected Node
          </button>
        </div>
      </div>
    </div>

    <!-- Right Panel: Interactive Simulator -->
    <div class="w-80 glass-panel flex flex-col rounded-2xl overflow-hidden border border-border flex-shrink-0">
      
      <!-- Simulator Header -->
      <div class="h-14 bg-muted/20 dark:bg-slate-900/60 border-b border-border flex items-center px-4 gap-3">
        <div class="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></div>
        <div class="flex flex-col text-left leading-tight">
          <span class="text-xs font-bold text-foreground">Bot Simulator</span>
          <span class="text-[9px] text-muted-foreground">Live WhatsApp Chat Test</span>
        </div>
      </div>

      <!-- Simulator Chat Area -->
      <div 
        id="sim-chat-area" 
        class="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/5 dark:bg-slate-950/60"
      >
        <div 
          v-for="(msg, i) in simMessages" 
          :key="i"
          class="flex flex-col max-w-[85%] leading-relaxed"
          :class="[msg.isSent ? 'ms-auto items-end' : 'me-auto items-start']"
        >
          <div 
            class="p-2.5 rounded-xl text-xs border"
            :class="[
              msg.isSent 
                ? 'bg-primary border-primary/20 text-white rounded-tr-none' 
                : 'bg-card border-border text-foreground rounded-tl-none shadow-sm'
            ]"
          >
            <span class="whitespace-pre-wrap">{{ msg.text }}</span>
          </div>
          <span class="text-[8px] text-muted-foreground mt-1 px-1">{{ msg.time }}</span>
        </div>
      </div>

      <!-- Simulator Input -->
      <div class="p-3 border-t border-border bg-muted/20 dark:bg-slate-900/30 flex gap-2">
        <input 
          v-model="testInput"
          type="text" 
          placeholder="Type here..." 
          @keydown.enter="handleSimulatorSend"
          class="flex-1 glass-input px-3 py-2 text-xs text-foreground bg-transparent"
        />
        <button 
          @click="handleSimulatorSend"
          class="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-opacity-95 shadow-md shadow-primary/20"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>

    </div>

  </div>
</template>
