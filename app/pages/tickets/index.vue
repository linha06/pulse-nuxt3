<script setup lang="ts">
import { ref } from 'vue'

const tickets = ref([
  { id: '1049', code: '#TKT-1049', subject: 'WABA OTP Registration Issue', category: 'Technical Support', priority: 'Medium', status: 'Open', agent: 'Cs Agent 1' },
  { id: '1048', code: '#TKT-1048', subject: 'SMS Campaign Blast Failure', category: 'Marketing Support', priority: 'High', status: 'In Progress', agent: 'Supervisor' },
  { id: '1047', code: '#TKT-1047', subject: 'Billing Invoice Discrepancy', category: 'Billing Support', priority: 'Low', status: 'Resolved', agent: 'Cs Agent 2' }
])
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2zm9 0v-3a2 2 0 00-2-2h-2a2 2 0 00-2 2v3a2 2 0 002 2h2a2 2 0 002-2z" /></svg>
          Ticketing Dashboard
        </h2>
        <p class="text-xs text-muted-foreground">Monitor and manage customer support resolution ticket queues.</p>
      </div>
      <NuxtLink 
        to="/tickets/config"
        class="px-4 py-2 bg-muted/40 hover:bg-muted/60 dark:bg-slate-900 border border-border text-foreground hover:text-foreground text-xs font-semibold rounded-xl transition-all"
      >
        Ticket Configuration
      </NuxtLink>
    </div>

    <!-- Stats summary row -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="glass-panel p-4 rounded-xl text-center">
        <span class="text-[10px] text-muted-foreground block">Total Tickets</span>
        <span class="text-xl font-bold text-foreground font-mono">1,240</span>
      </div>
      <div class="glass-panel p-4 rounded-xl text-center">
        <span class="text-[10px] text-muted-foreground block">Open Tickets</span>
        <span class="text-xl font-bold text-amber-500 dark:text-amber-400 font-mono">42</span>
      </div>
      <div class="glass-panel p-4 rounded-xl text-center">
        <span class="text-[10px] text-muted-foreground block">In Progress</span>
        <span class="text-xl font-bold text-blue-500 dark:text-blue-400 font-mono">15</span>
      </div>
      <div class="glass-panel p-4 rounded-xl text-center">
        <span class="text-[10px] text-muted-foreground block">Resolved</span>
        <span class="text-xl font-bold text-emerald-500 dark:text-emerald-400 font-mono">1,183</span>
      </div>
    </div>

    <!-- Active Tickets table -->
    <div class="glass-panel p-6 rounded-2xl space-y-4">
      <h3 class="text-sm font-bold text-foreground">Active Ticket Queue</h3>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground">
              <th class="pb-3 font-semibold">Ticket ID</th>
              <th class="pb-3 font-semibold">Subject</th>
              <th class="pb-3 font-semibold">Category</th>
              <th class="pb-3 font-semibold">Priority</th>
              <th class="pb-3 font-semibold">Status</th>
              <th class="pb-3 font-semibold">Assigned Agent</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr 
              v-for="t in tickets" 
              :key="t.id" 
              class="hover:bg-muted/10 transition-colors cursor-pointer"
              @click="navigateTo(`/tickets/${t.id}`)"
            >
              <td class="py-3 font-mono text-muted-foreground">{{ t.code }}</td>
              <td class="py-3 font-semibold text-foreground">{{ t.subject }}</td>
              <td class="py-3 text-muted-foreground">{{ t.category }}</td>
              <td class="py-3">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold border uppercase"
                  :class="[
                    t.priority === 'High' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20' :
                    t.priority === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                    'bg-slate-500/10 text-slate-500 border-slate-500/20'
                  ]"
                >
                  {{ t.priority }}
                </span>
              </td>
              <td class="py-3">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold border uppercase"
                  :class="[
                    t.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
                    t.status === 'In Progress' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                    'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                  ]"
                >
                  {{ t.status }}
                </span>
              </td>
              <td class="py-3 text-muted-foreground">{{ t.agent }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
