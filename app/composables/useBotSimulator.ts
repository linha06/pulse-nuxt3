import { ref } from 'vue'

export interface ChatMessage {
  id: string
  message: string
  time: string
  senderId: string
  type: string
  isSent: boolean
  isSeen?: boolean
  isStared?: boolean
  interactiveData?: any
}


export function useBotSimulator() {
  const history = ref<ChatMessage[]>([])

  const sessionData = ref<Record<string, any>>({
    customerPhone: '628123456789',
  })

  const currentNodeCode = ref<string | null>(null)
  const isProcessing = ref(false)
  const availableNodes = ref<any[]>([])

  function reset() {
    history.value = []
    sessionData.value = {
      customerPhone: '628123456789',
    }
    currentNodeCode.value = null
    isProcessing.value = false
  }

  function start(nodes: any[], startCode: string) {
    reset()
    availableNodes.value = nodes
    executeNode(startCode)
  }

  function addSystemLog(content: string) {
    history.value.push({
      id: `sys-${Date.now()}`,
      message: content,
      time: new Date().toISOString(),
      senderId: 'system',
      type: 'system',
      isSent: false,
      isSeen: true,
      isStared: false,
    })
  }

  function addBotMessage(node: any) {
    const text = node.bodyText

    const chatMsg: ChatMessage = {
      id: `bot-${Date.now()}`,
      message: typeof text === 'string' ? resolveVariables(text) : (text as any)?.body?.text ? resolveVariables((text as any).body.text) : (node.messageTemplate || ''),
      time: new Date().toISOString(),
      senderId: 'bot',
      type: (text as any)?.type || 'text',
      isSent: false,
      isSeen: true,
      isStared: false,
      interactiveData: typeof text === 'object' ? JSON.parse(JSON.stringify(text)) : undefined,
    }

    if (chatMsg.interactiveData?.body?.text)
      chatMsg.interactiveData.body.text = resolveVariables(chatMsg.interactiveData.body.text)

    history.value.push(chatMsg)
  }

  function addUserMessage(content: string) {
    history.value.push({
      id: `user-${Date.now()}`,
      message: content,
      time: new Date().toISOString(),
      senderId: 'user',
      type: 'text',
      isSent: true,
      isSeen: true,
      isStared: false,
    })
  }

  function resolveVariables(template: string): string {
    if (typeof template !== 'string') return ''
    return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
      const parts = path.trim().split('.')
      let val: any = sessionData.value
      for (const part of parts) {
        if (val && typeof val === 'object')
          val = val[part]
        else
          return match
      }
      return val !== undefined ? val : match
    })
  }

  async function executeNode(code: string) {
    const node = availableNodes.value.find(n => n.code === code)
    if (!node) {
      addSystemLog(`Error: Node with code "${code}" not found.`)
      return
    }

    currentNodeCode.value = code
    isProcessing.value = true

    // Simulate small delay
    await new Promise(resolve => setTimeout(resolve, 600))

    if (node.nodeType === 'db_lookup' && node.dbLookupConfig) {
      addSystemLog(`🔍 DB Lookup: ${node.dbLookupConfig.collection}`)

      const { resultVariable, multiple, selectFields, collection } = node.dbLookupConfig
      const generateItem = (index: number = 1) => {
        const item: Record<string, any> = { id: `id-${index}` }
        if (selectFields && selectFields.length > 0) {
          selectFields.forEach((field: string) => {
            if (field === 'id') return
            if (field.toLowerCase().includes('name'))
              item[field] = `Simulated Name ${index}`
            else if (field.toLowerCase().includes('phone'))
              item[field] = `62800000000${index}`
            else if (field.toLowerCase().includes('email'))
              item[field] = `simulated${index}@example.com`
            else if (field.toLowerCase().includes('date'))
              item[field] = new Date().toISOString().split('T')[0]
            else if (field.toLowerCase().includes('status'))
              item[field] = 'Active'
            else if (field.toLowerCase().includes('balance'))
              item[field] = 1000 * index
            else if (field.toLowerCase().includes('price') || field.toLowerCase().includes('amount'))
              item[field] = 50000 * index
            else item[field] = `Value for ${field} ${index}`
          })
        } else {
          item.name = `Simulated ${collection} ${index}`
          item.status = 'Ready'
          item.updatedAt = new Date().toISOString()
        }
        return item
      }

      if (multiple)
        sessionData.value[resultVariable] = [generateItem(1), generateItem(2)]
      else
        sessionData.value[resultVariable] = generateItem(1)

      isProcessing.value = false
      const next = node.nextNodes.find((n: any) => n.condition === 'default')
      if (next) executeNode(next.targetNode)
      return
    }

    if (node.nodeType === 'message') {
      addBotMessage(node)
      isProcessing.value = false
      const next = node.nextNodes.find((n: any) => n.condition === 'default')
      if (next) executeNode(next.targetNode)
      return
    }

    if (node.nodeType === 'handoff') {
      addSystemLog('🔀 Handoff ke Agent')
      if (node.handoffConfig?.message)
        addSystemLog(`Handoff Msg: ${resolveVariables(node.handoffConfig.message)}`)
      isProcessing.value = false
      return
    }

    if (node.nodeType === 'api_call' && node.apiCallConfig) {
      addSystemLog(`🌐 API Call: ${node.apiCallConfig.method} ${node.apiCallConfig.endpoint}`)
      const { resultVariable } = node.apiCallConfig
      if (resultVariable) {
        sessionData.value[resultVariable] = {
          status: 'success',
          data: { simulated: true },
        }
      }
      isProcessing.value = false
      const next = node.nextNodes.find((n: any) => n.condition === 'default')
      if (next) executeNode(next.targetNode)
      return
    }

    if (node.nodeType === 'wait_input') {
      isProcessing.value = false
      return
    }

    if (node.nodeType === 'end') {
      if (node.messageTemplate || node.bodyText) {
        addBotMessage(node)
      }
      addSystemLog('--- Sesi Berakhir ---')
      isProcessing.value = false
      return
    }

    isProcessing.value = false
  }

  async function sendInput(input: string, matchValue?: string) {
    addUserMessage(input)
    isProcessing.value = true

    const currentNode = availableNodes.value.find(n => n.code === currentNodeCode.value)
    if (!currentNode || currentNode.nodeType !== 'wait_input') {
      isProcessing.value = false
      return
    }

    if (currentNode.inputValidation?.saveAs)
      sessionData.value[currentNode.inputValidation.saveAs] = input

    const next = currentNode.nextNodes.find((n: any) => {
      if (n.condition === 'user_input')
        return n.matchValue === (matchValue || input)
      return false
    }) || currentNode.nextNodes.find((n: any) => n.condition === 'default')

    if (next) executeNode(next.targetNode)
    else addSystemLog('Error: No valid path found for this input.')

    isProcessing.value = false
  }

  return {
    history,
    sessionData,
    currentNodeCode,
    isProcessing,
    start,
    reset,
    sendInput,
  }
}
