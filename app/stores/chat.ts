import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface ChatMessage {
  id: string
  wamid?: string
  message: string
  time: string
  senderId: string
  type: string
  isSent: boolean
  isSeen: boolean
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
  attachment?: {
    url: string
    mimeType: string
  } | null
}

export interface Chat {
  id: string
  fullName: string
  avatar: string
  status: string
  wabaId: string
  wabaPhone?: string
  phone: string
  unseenMsgs: number
  messages: ChatMessage[]
  lastMessage?: ChatMessage
  customerName?: string
  chatStatus?: string
  tags?: string[]
}

export const useChatStore = defineStore('chat', () => {
  const chats = ref<Chat[]>([])
  const activeChat = ref<Chat | null>(null)
  const isListLoading = ref(false)
  const isChatLoading = ref(false)
  const errorList = ref<string | null>(null)
  const errorChat = ref<string | null>(null)

  // Pagination & Prefetch States
  const currentPage = ref(1)
  const limit = ref(10)
  const hasMore = ref(true)
  const prefetchedChats = ref<Chat[]>([])
  const isPrefetching = ref(false)

  const unreadCount = computed(() => {
    return chats.value.reduce((total, chat) => total + (chat.unseenMsgs || 0), 0)
  })

  async function fetchPage(pageNumber: number, pageSize: number): Promise<Chat[]> {
    const response = await api.get('/waba/chat-center', {
      params: { page: pageNumber, limit: pageSize }
    })
    const data = response.data
    const rawMessages = data.messages?.data || []
    
    // Map raw messages to chats
    const groupedChats: Record<string, any> = {}
    rawMessages.forEach((msg: any) => {
      const key = `${msg.waba}:${msg.phone}`
      if (!groupedChats[key] || new Date(msg.createdAt) > new Date(groupedChats[key].createdAt)) {
        groupedChats[key] = msg
      }
    })

    return Object.values(groupedChats).map((msg: any) => {
      const lastMsg: ChatMessage = {
        id: msg._id || msg.id,
        message: msg.message,
        time: msg.createdAt,
        senderId: msg.type === 'OUTGOING' ? msg.waba : msg.phone,
        type: msg.messageType || 'text',
        isSent: msg.type === 'OUTGOING',
        isSeen: msg.messageStatus === 'read',
        status: msg.messageStatus === 'read' ? 'read' : 'sent',
        attachment: msg.attachment
      }
      return {
        id: `${msg.waba}:${msg.phone}`,
        fullName: msg.customerName || msg.phone,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.customerName || msg.phone)}&background=6366f1&color=fff&size=80&bold=true`,
        status: 'online',
        wabaId: msg.waba,
        wabaPhone: msg.wabaPhone,
        phone: msg.phone,
        unseenMsgs: msg.unreadCount || 0,
        messages: [],
        lastMessage: lastMsg,
        customerName: msg.customerName,
        chatStatus: msg.status || 'open',
        tags: msg.tags || []
      }
    })
  }

  async function prefetchNextPage() {
    if (!hasMore.value || isPrefetching.value) return
    isPrefetching.value = true
    const nextPage = currentPage.value + 1
    try {
      const nextChats = await fetchPage(nextPage, limit.value)
      const existingIds = new Set(chats.value.map(c => c.id))
      const uniqueNextChats = nextChats.filter(c => !existingIds.has(c.id))
      
      prefetchedChats.value = uniqueNextChats
      if (nextChats.length < limit.value) {
        hasMore.value = false
      }
    } catch (err) {
      console.warn('Failed to prefetch next page of chats:', err)
      hasMore.value = false
    } finally {
      isPrefetching.value = false
    }
  }

  async function fetchChats() {
    isListLoading.value = true
    errorList.value = null
    currentPage.value = 1
    hasMore.value = true
    prefetchedChats.value = []
    try {
      const firstPageChats = await fetchPage(1, limit.value)
      chats.value = firstPageChats
      
      if (firstPageChats.length < limit.value) {
        hasMore.value = false
      } else {
        prefetchNextPage()
      }
    } catch (err) {
      errorList.value = 'Failed to load conversations.'
      console.warn('Could not fetch chats, loading fallback conversations.', err)
      chats.value = [
        {
          id: 'waba-1:+6281234567890',
          fullName: 'John Doe',
          avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=6366f1&color=fff&size=80&bold=true',
          status: 'online',
          wabaId: 'waba-1',
          wabaPhone: '+6281234567890',
          phone: '+6281234567890',
          unseenMsgs: 2,
          messages: [],
          lastMessage: {
            id: 'm1',
            message: 'Hello, I have an issue with my transaction.',
            time: new Date().toISOString(),
            senderId: '+6281234567890',
            type: 'text',
            isSent: false,
            isSeen: false,
            status: 'sent'
          },
          customerName: 'John Doe',
          chatStatus: 'open',
          tags: ['Support', 'Billing']
        },
        {
          id: 'waba-1:+6285612345678',
          fullName: 'Jane Smith',
          avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=10b981&color=fff&size=80&bold=true',
          status: 'online',
          wabaId: 'waba-1',
          wabaPhone: '+6281234567890',
          phone: '+6285612345678',
          unseenMsgs: 0,
          messages: [],
          lastMessage: {
            id: 'm2',
            message: 'Thank you for the update!',
            time: new Date(Date.now() - 3600000).toISOString(),
            senderId: 'waba-1',
            type: 'text',
            isSent: true,
            isSeen: true,
            status: 'read'
          },
          customerName: 'Jane Smith',
          chatStatus: 'open',
          tags: ['Sales']
        }
      ]
      hasMore.value = false
    } finally {
      isListLoading.value = false
    }
  }

  async function loadMoreChats() {
    if (isListLoading.value || (isPrefetching.value && prefetchedChats.value.length === 0)) return
    
    if (prefetchedChats.value.length > 0) {
      chats.value.push(...prefetchedChats.value)
      currentPage.value++
      prefetchedChats.value = []
      prefetchNextPage()
    } else if (hasMore.value) {
      isPrefetching.value = true
      const nextPage = currentPage.value + 1
      try {
        const nextChats = await fetchPage(nextPage, limit.value)
        const existingIds = new Set(chats.value.map(c => c.id))
        const uniqueNextChats = nextChats.filter(c => !existingIds.has(c.id))
        
        chats.value.push(...uniqueNextChats)
        currentPage.value++
        if (nextChats.length < limit.value) {
          hasMore.value = false
        } else {
          prefetchNextPage()
        }
      } catch (err) {
        console.warn('Failed to load more chats:', err)
        hasMore.value = false
      } finally {
        isPrefetching.value = false
      }
    }
  }

  async function openChat(chatId: string) {
    isChatLoading.value = true
    errorChat.value = null
    const selectedChat = chats.value.find(c => c.id === chatId)
    if (!selectedChat) {
      errorChat.value = 'Conversation not found.'
      isChatLoading.value = false
      return
    }

    // Set activeChat immediately so UI responds to the click
    activeChat.value = {
      ...selectedChat,
      messages: [],
      unseenMsgs: 0
    }
    selectedChat.unseenMsgs = 0

    try {
      const response = await api.get(`/waba/chat-center/${selectedChat.phone}`, {
        params: { wabaId: selectedChat.wabaId }
      })
      const rawData = response.data?.data
      const rawHistory = Array.isArray(rawData) ? rawData : (Array.isArray(rawData?.data) ? rawData.data : [])
      
      const mappedMessages: ChatMessage[] = rawHistory.map((rawMsg: any) => ({
        id: rawMsg._id || rawMsg.id,
        message: rawMsg.message,
        time: rawMsg.createdAt,
        senderId: rawMsg.type === 'OUTGOING' ? selectedChat.wabaId : selectedChat.phone,
        type: rawMsg.messageType || 'text',
        isSent: rawMsg.type === 'OUTGOING',
        isSeen: rawMsg.status === 'read' || rawMsg.messageStatus === 'read',
        status: (rawMsg.status === 'read' ? 'read' : 'sent') as any,
        attachment: rawMsg.attachment
      }))

      activeChat.value = {
        ...selectedChat,
        messages: mappedMessages,
        unseenMsgs: 0
      }

      // Mark as read in background
      api.patch(`/waba/chat-center/${selectedChat.phone}/read`, {}, {
        params: { wabaId: selectedChat.wabaId }
      }).catch(() => {})
    } catch (err) {
      errorChat.value = 'Could not load message history from server.'
      console.warn('Chat history fetch failed, showing fallback mock conversation:', err)
      
      // Populate with realistic mock history depending on phone
      const isJohn = selectedChat.phone === '+6281234567890'
      const mockMsgs: ChatMessage[] = isJohn ? [
        {
          id: 'm1_1',
          message: 'Hi, is anyone available?',
          time: new Date(Date.now() - 7200000).toISOString(),
          senderId: selectedChat.phone,
          type: 'text',
          isSent: false,
          isSeen: true,
          status: 'read'
        },
        {
          id: 'm1_2',
          message: 'Hi John! Yes, how can we help you today?',
          time: new Date(Date.now() - 7100000).toISOString(),
          senderId: selectedChat.wabaId,
          type: 'text',
          isSent: true,
          isSeen: true,
          status: 'read'
        },
        {
          id: 'm1_3',
          message: 'Hello, I have an issue with my transaction.',
          time: new Date(Date.now() - 300000).toISOString(),
          senderId: selectedChat.phone,
          type: 'text',
          isSent: false,
          isSeen: false,
          status: 'sent'
        }
      ] : [
        {
          id: 'm2_1',
          message: 'I want to ask about the pricing plans.',
          time: new Date(Date.now() - 14400000).toISOString(),
          senderId: selectedChat.phone,
          type: 'text',
          isSent: false,
          isSeen: true,
          status: 'read'
        },
        {
          id: 'm2_2',
          message: 'Sure Jane! We have Starter, Pro, and Enterprise plans. I have sent you the pricing catalog.',
          time: new Date(Date.now() - 14000000).toISOString(),
          senderId: selectedChat.wabaId,
          type: 'text',
          isSent: true,
          isSeen: true,
          status: 'read'
        },
        {
          id: 'm2_3',
          message: 'Thank you for the update!',
          time: new Date(Date.now() - 3600000).toISOString(),
          senderId: selectedChat.phone,
          type: 'text',
          isSent: false,
          isSeen: true,
          status: 'read'
        }
      ]

      activeChat.value = {
        ...selectedChat,
        messages: mockMsgs,
        unseenMsgs: 0
      }
    } finally {
      isChatLoading.value = false
    }
  }

  async function sendMessage(text: string, file: File | null = null) {
    if (!activeChat.value) return
    const currentChat = activeChat.value

    const tempId = `temp-${Date.now()}`
    const optimisticMessage: ChatMessage = {
      id: tempId,
      message: text,
      time: new Date().toISOString(),
      senderId: currentChat.wabaId,
      type: file ? 'image' : 'text',
      isSent: true,
      isSeen: false,
      status: 'pending',
      attachment: file ? { url: URL.createObjectURL(file), mimeType: file.type } : null
    }

    currentChat.messages.push(optimisticMessage)
    
    // Update last message in list
    const listChat = chats.value.find(c => c.id === currentChat.id)
    if (listChat) {
      listChat.lastMessage = optimisticMessage
      // Move to top
      const idx = chats.value.indexOf(listChat)
      if (idx > 0) {
        chats.value.splice(idx, 1)
        chats.value.unshift(listChat)
      }
    }

    try {
      let response
      if (file) {
        const formData = new FormData()
        formData.append('phone', currentChat.phone)
        formData.append('wabaId', currentChat.wabaId)
        formData.append('messageType', file.type.startsWith('image/') ? 'image' : 'document')
        formData.append('message', '')
        formData.append('caption', text)
        formData.append('attachment', file)

        response = await api.post('/waba/chat-center/basic', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        response = await api.post('/waba/chat-center/basic', {
          phone: currentChat.phone,
          wabaId: currentChat.wabaId,
          messageType: 'text',
          message: text
        })
      }

      const resData = response.data?.data || response.data
      const msgIndex = currentChat.messages.findIndex(m => m.id === tempId)
      if (msgIndex !== -1 && currentChat.messages[msgIndex]) {
        currentChat.messages[msgIndex].id = resData._id || resData.id || tempId
        currentChat.messages[msgIndex].status = 'sent'
      }
    } catch (err) {
      const msgIndex = currentChat.messages.findIndex(m => m.id === tempId)
      if (msgIndex !== -1 && currentChat.messages[msgIndex]) {
        currentChat.messages[msgIndex].status = 'failed'
      }
      console.error(err)
    }
  }

  return {
    chats,
    activeChat,
    isListLoading,
    isChatLoading,
    errorList,
    errorChat,
    unreadCount,
    currentPage,
    limit,
    hasMore,
    prefetchedChats,
    isPrefetching,
    fetchChats,
    openChat,
    sendMessage,
    loadMoreChats
  }
})
