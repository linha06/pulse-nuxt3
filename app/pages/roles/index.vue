<script setup lang="ts">
import { ref } from 'vue'

const roles = ref([
  { id: '1', name: 'Administrator', userCount: 2, description: 'Full access to the entire system, including system settings, channel integration, and audit logs.' },
  { id: '2', name: 'Supervisor', userCount: 4, description: 'Access to analytics dashboard, campaign creation, template approval, and supervisor ticketing.' },
  { id: '3', name: 'CS Agent', userCount: 15, description: 'Limited access to chat in Chat Center, respond to customer tickets, and manage personal contacts.' }
])
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-xl font-extrabold tracking-tight">Role Management</h2>
        <p class="text-xs text-muted-foreground">Manage user roles and operational access rights for customer service agents.</p>
      </div>
      <NuxtLink 
        to="/roles/add"
        class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10"
      >
        + Add New Role
      </NuxtLink>
    </div>

    <!-- Roles Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div 
        v-for="role in roles" 
        :key="role.id"
        class="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative"
      >
        <div class="flex justify-between items-center">
          <span class="text-xs text-muted-foreground font-semibold">{{ role.userCount }} Users</span>
          <div class="flex -space-x-2">
            <div 
              v-for="i in Math.min(role.userCount, 3)" 
              :key="i"
              class="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500 dark:text-slate-300"
            >
              U{{ i }}
            </div>
            <div v-if="role.userCount > 3" class="w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-[9px] text-muted-foreground font-semibold">
              +{{ role.userCount - 3 }}
            </div>
          </div>
        </div>

        <div class="space-y-1">
          <h3 class="text-base font-bold tracking-tight text-foreground">{{ role.name }}</h3>
          <p class="text-xs text-muted-foreground leading-relaxed">{{ role.description }}</p>
        </div>

        <div class="mt-auto pt-4 border-t border-border flex justify-between items-center">
          <NuxtLink :to="`/roles/edit/${role.id}`" class="text-xs text-primary font-semibold hover:underline">Edit Role</NuxtLink>
          <button class="text-xs text-rose-400 font-semibold hover:underline">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>
