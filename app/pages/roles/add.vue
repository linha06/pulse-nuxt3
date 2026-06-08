<script setup lang="ts">
import { ref } from 'vue'

const roleName = ref('')
const roleDescription = ref('')

const permissions = ref([
  { module: 'Chat Center', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
  { module: 'Channels Integration', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: false }, { name: 'Delete', checked: false } ] },
  { module: 'Campaigns & Broadcast', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
  { module: 'Tickets', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] }
])

const handleSave = () => {
  if (!roleName.value) {
    alert('Please enter a role name.')
    return
  }
  // Redirect back to index
  navigateTo('/roles')
}
</script>

<template>
  <div class="space-y-6 max-w-3xl">
    <div>
      <h2 class="text-xl font-extrabold tracking-tight text-foreground">Create New Role</h2>
      <p class="text-xs text-muted-foreground">Define the role name and customize its permission settings.</p>
    </div>

    <div class="glass-panel p-6 rounded-2xl space-y-6">
      
      <!-- Input fields -->
      <div class="space-y-4">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-muted-foreground">Role Name</label>
          <input 
            v-model="roleName"
            type="text" 
            placeholder="Example: CS Supervisor" 
            class="glass-input px-3 py-2 text-xs text-foreground bg-transparent" 
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-muted-foreground">Description</label>
          <textarea 
            v-model="roleDescription"
            placeholder="Describe the role's purpose..." 
            rows="3"
            class="glass-input px-3 py-2 text-xs text-foreground bg-transparent"
          ></textarea>
        </div>
      </div>

      <!-- Permissions Checklist Grid -->
      <div class="space-y-4">
        <h3 class="text-sm font-bold border-b border-border pb-3">Module Permission Control</h3>
        
        <div class="space-y-3">
          <div 
            v-for="perm in permissions" 
            :key="perm.module"
            class="grid grid-cols-1 md:grid-cols-4 gap-4 p-3 bg-muted/20 border border-border rounded-xl items-center"
          >
            <span class="text-xs font-bold text-foreground">{{ perm.module }}</span>
            <div class="md:col-span-3 flex gap-6">
              <label 
                v-for="act in perm.actions" 
                :key="act.name"
                class="flex items-center gap-2 cursor-pointer text-xs text-muted-foreground select-none"
              >
                <input 
                  v-model="act.checked"
                  type="checkbox" 
                  class="w-4 h-4 rounded border-border bg-transparent accent-primary text-primary focus:ring-primary/20"
                />
                {{ act.name }}
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="flex gap-3 pt-4">
        <button 
          @click="handleSave"
          class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-lg shadow-primary/20"
        >
          Save Role
        </button>
        <NuxtLink 
          to="/roles"
          class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground hover:text-foreground text-xs font-semibold rounded-xl transition-all"
        >
          Cancel
        </NuxtLink>
      </div>

    </div>
  </div>
</template>
