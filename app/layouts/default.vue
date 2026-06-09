<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()

const handleLogout = async () => {
  await authStore.logout()
  navigateTo('/auth/login')
}

const isSidebarCollapsed = ref(false)
const agentStatus = ref('online') // online, away, offline
const isStatusDropdownOpen = ref(false)
const isDarkMode = ref(false)

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const setAgentStatus = (status: string) => {
  agentStatus.value = status
  isStatusDropdownOpen.value = false
}

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
  if (isDarkMode.value) {
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  } else {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  }
}

// Close status dropdown on outside click and initialize theme
onMounted(() => {
  window.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.status-selector')) {
      isStatusDropdownOpen.value = false
    }
  })

  // Theme setup — default to light mode for first-time visitors
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark') {
    isDarkMode.value = true
    document.documentElement.classList.add('dark')
  } else {
    isDarkMode.value = false
    document.documentElement.classList.remove('dark')
  }
})

const menuGroups = [
  {
    heading: 'Dashboard',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' }
    ]
  },
  {
    heading: 'WhatsApp Business Official',
    items: [
      { path: '/campaigns', label: 'Campaigns', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
      { path: '/templates', label: 'HSM Template', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
      { path: '/whatsappBot', label: 'WhatsApp Bot', icon: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z' },
      { path: '/ai-agent', label: 'AI Chat', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
      { path: '/broadcast', label: 'Broadcast', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' }
    ]
  },
  {
    heading: 'Chat & Ticket',
    items: [
      { path: '/chat', label: 'Chat Center', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
      { path: '/tickets', label: 'Ticket Dashboard', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2zm9 0v-3a2 2 0 00-2-2h-2a2 2 0 00-2 2v3a2 2 0 002 2h2a2 2 0 002-2z' },
      { path: '/tickets/config', label: 'Ticket Configuration', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' }
    ]
  },
  {
    heading: 'Email Management',
    items: [
      { path: '/mailbox', label: 'Mailbox', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' }
    ]
  },
  {
    heading: 'Reports',
    items: [
      { path: '/reports', label: 'Reports', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' }
    ]
  },
  {
    heading: 'Channels',
    items: [
      { path: '/channels', label: 'All Channels', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
      { path: '/channels/wa-official', label: 'WA Official', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' },
      { path: '/channels/wa-unofficial', label: 'WA Unofficial', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
      { path: '/channels/telegram', label: 'Telegram', icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
      { path: '/channels/email', label: 'Email', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' }
    ]
  },
  {
    heading: 'Roles & Permissions',
    items: [
      { path: '/roles', label: 'Roles', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z' },
      { path: '/permissions', label: 'Permissions', icon: 'M8 11V7a4 4 0 118 0v4m-8 0a2 2 0 00-2 2v3a2 2 0 002 2h8a2 2 0 002-2v-3a2 2 0 00-2-2' }
    ]
  },
  {
    heading: 'System',
    items: [
      { path: '/settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 00-2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' }
    ]
  }
]
</script>

<template>
  <div class="h-screen overflow-hidden bg-background text-foreground flex transition-colors duration-300">
    
    <!-- Collapsible Sidebar -->
    <aside 
      class="glass-panel border-y-0 border-l-0 transition-all duration-300 z-30 flex flex-col h-full"
      :class="[isSidebarCollapsed ? 'w-20' : 'w-64']"
    >
      <!-- Logo area -->
      <div class="h-16 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center px-4 justify-between">
        <div class="flex items-center gap-2 overflow-hidden" v-if="!isSidebarCollapsed">
          <!-- Premium Logo Mark -->
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
            <span class="font-bold text-white text-base">G</span>
          </div>
          <span class="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:via-slate-100 dark:to-slate-300 tracking-tight whitespace-nowrap">Grahacom Omni</span>
        </div>
        <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-lg shadow-primary/20 mx-auto" v-else>
          <span class="font-bold text-white text-base">G</span>
        </div>
      </div>

      <!-- Grouped Navigation links -->
      <nav class="flex-1 py-4 overflow-y-auto space-y-4 px-3">
        <div v-for="group in menuGroups" :key="group.heading" class="space-y-1">
          <!-- Group Header -->
          <div 
            v-if="!isSidebarCollapsed" 
            class="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase pb-1 pt-2 select-none"
          >
            {{ group.heading }}
          </div>
          <!-- Divider for collapsed state group separation -->
          <div v-else class="h-px bg-slate-200/50 dark:bg-slate-800/50 my-2 mx-2"></div>

          <!-- Group items -->
          <NuxtLink 
            v-for="item in group.items" 
            :key="item.path"
            :to="item.path" 
            class="flex items-center gap-4 px-3 py-2.5 rounded-xl hover:bg-slate-200/40 dark:hover:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all group relative"
            active-class="sidebar-link-active"
          >
            <svg 
              class="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-105" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
              stroke-width="1.8"
            >
              <path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" />
            </svg>
            <span 
              class="text-sm font-medium transition-all duration-200"
              :class="[isSidebarCollapsed ? 'opacity-0 scale-95 pointer-events-none absolute' : 'opacity-100']"
            >
              {{ item.label }}
            </span>

            <!-- Tooltip on collapsed state -->
            <div 
              v-if="isSidebarCollapsed"
              class="absolute left-full ml-4 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-md"
            >
              {{ item.label }}
            </div>
          </NuxtLink>
        </div>
        <!-- Divider & Logout button in Sidebar -->
        <div class="h-px bg-slate-200/50 dark:bg-slate-800/50 my-4 mx-3"></div>
        <button 
          @click="handleLogout"
          class="w-full flex items-center gap-4 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-500 transition-all group relative text-left"
        >
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span 
            class="text-sm font-medium transition-all duration-200"
            :class="[isSidebarCollapsed ? 'opacity-0 scale-95 pointer-events-none absolute' : 'opacity-100']"
          >
            Log Out
          </span>
          <div 
            v-if="isSidebarCollapsed"
            class="absolute left-full ml-4 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-rose-500 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-md"
          >
            Log Out
          </div>
        </button>
      </nav>

      <!-- Sidebar Footer / Collapse Controller -->
      <div class="p-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-center">
        <button 
          @click="toggleSidebar"
          class="w-9 h-9 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all border border-slate-200 dark:border-slate-800/40"
        >
          <svg 
            class="w-5 h-5 transition-transform duration-300"
            :class="{'rotate-180': isSidebarCollapsed}"
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main Content Panel -->
    <div class="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
      
      <!-- Topbar Header -->
      <header class="h-16 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between px-6 z-20 backdrop-blur-md bg-background/50 flex-shrink-0">
        
        <!-- Welcome Search indicator -->
        <div class="flex items-center gap-4">
          <h1 class="text-sm font-medium text-slate-500 dark:text-slate-400 hidden sm:block">Dashboard Overview</h1>
        </div>

        <!-- Toolbar items -->
        <div class="flex items-center gap-4">
          
          <!-- Theme Switcher -->
          <button 
            @click="toggleTheme" 
            class="w-9 h-9 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
            title="Toggle theme"
          >
            <!-- Sun Icon (visible in Dark mode) -->
            <svg v-if="isDarkMode" class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m2.828 2.829a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <!-- Moon Icon (visible in Light mode) -->
            <svg v-else class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>

          <!-- Agent Status Selector -->
          <div class="relative status-selector">
            <button 
              @click="isStatusDropdownOpen = !isStatusDropdownOpen"
              class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
            >
              <span 
                class="w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse"
                :class="{
                  'bg-emerald-500': agentStatus === 'online',
                  'bg-amber-500': agentStatus === 'away',
                  'bg-slate-500 animate-none': agentStatus === 'offline'
                }"
              ></span>
              <span class="capitalize">{{ agentStatus }}</span>
              <svg class="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
 
            <!-- Dropdown Options -->
            <div 
              v-if="isStatusDropdownOpen"
              class="absolute right-0 mt-2 w-36 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1 z-50"
            >
              <button 
                @click="setAgentStatus('online')"
                class="w-full px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/50 flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 text-left transition-colors"
              >
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span> Online
              </button>
              <button 
                @click="setAgentStatus('away')"
                class="w-full px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/50 flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 text-left transition-colors"
              >
                <span class="w-2 h-2 rounded-full bg-amber-500"></span> Away
              </button>
              <button 
                @click="setAgentStatus('offline')"
                class="w-full px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/50 flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 text-left transition-colors"
              >
                <span class="w-2 h-2 rounded-full bg-slate-500"></span> Offline
              </button>
            </div>
          </div>

          <!-- Notification Trigger -->
          <button class="w-9 h-9 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all relative">
            <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full"></span>
          </button>

          <!-- Divider -->
          <div class="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

          <!-- Profile Badge -->
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200 text-sm select-none">
              JD
            </div>
            <div class="hidden md:flex flex-col text-left leading-none">
              <span class="text-sm font-semibold text-slate-800 dark:text-slate-200">John Doe</span>
              <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">Supervisor</span>
            </div>
          </div>

          <!-- Divider -->
          <div class="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

          <!-- Logout Button -->
          <button 
            @click="handleLogout" 
            class="w-9 h-9 rounded-lg hover:bg-rose-500/10 hover:text-rose-600 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-all"
            title="Log Out"
          >
            <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>

        </div>
      </header>

      <!-- Main view router -->
      <main class="flex-1 overflow-y-auto p-6 relative">
        <slot />
      </main>

    </div>

  </div>
</template>
