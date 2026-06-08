<script setup lang="ts">
import { ref, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

const roleName = ref('')
const roleDescription = ref('')
const isLoading = ref(false)

const permissions = ref([
  { module: 'Chat Center', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
  { module: 'Channels Integration', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: false }, { name: 'Delete', checked: false } ] },
  { module: 'Campaigns & Broadcast', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
  { module: 'Tickets', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] }
])

onMounted(async () => {
  const id = route.params.id as string
  isLoading.value = true
  try {
    const res = await api.get(`/roles/${id}`)
    const role = res.data?.data || res.data || null
    if (role) {
      roleName.value = role.name || ''
      roleDescription.value = role.description || ''
      // if backend returns permissions mapping, we map them here
    }
  } catch (err) {
    console.warn('Could not load role details, loading mock details.', err)
    if (id === '1') {
      roleName.value = 'Administrator'
      roleDescription.value = 'Full access to the entire system, including system settings, channel integration, and audit logs.'
      permissions.value = [
        { module: 'Chat Center', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] },
        { module: 'Channels Integration', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] },
        { module: 'Campaigns & Broadcast', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] },
        { module: 'Tickets', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] }
      ]
    } else if (id === '3') {
      roleName.value = 'CS Agent'
      roleDescription.value = 'Limited access to chat in Chat Center, respond to customer tickets, and manage personal contacts.'
      permissions.value = [
        { module: 'Chat Center', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
        { module: 'Channels Integration', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: false }, { name: 'Delete', checked: false } ] },
        { module: 'Campaigns & Broadcast', actions: [ { name: 'Read', checked: false }, { name: 'Write', checked: false }, { name: 'Delete', checked: false } ] },
        { module: 'Tickets', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] }
      ]
    } else {
      roleName.value = 'Supervisor'
      roleDescription.value = 'Access to analytics dashboard, campaign creation, template approval, and supervisor ticketing.'
      permissions.value = [
        { module: 'Chat Center', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
        { module: 'Channels Integration', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
        { module: 'Campaigns & Broadcast', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: false } ] },
        { module: 'Tickets', actions: [ { name: 'Read', checked: true }, { name: 'Write', checked: true }, { name: 'Delete', checked: true } ] }
      ]
    }
  } finally {
    isLoading.value = false
  }
})

const handleSave = () => {
  if (!roleName.value) {
    alert('Please enter a role name.')
    return
  }
  // Simulate save and redirect back
  navigateTo('/roles')
}
</script>

<template>
  <div class="space-y-6 max-w-3xl">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button @click="router.back()" class="p-2 hover:bg-muted/20 text-foreground rounded-lg transition-all border border-border">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <div>
        <h2 class="text-xl font-extrabold tracking-tight text-foreground">Edit Role</h2>
        <p class="text-sm text-muted-foreground">Modify permissions and description settings for this role.</p>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-sm text-muted-foreground">Loading role data...</div>

    <div v-else class="glass-panel p-6 rounded-2xl space-y-6">
      <!-- Input fields -->
      <div class="space-y-4">
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">Role Name</label>
          <input 
            v-model="roleName"
            type="text" 
            placeholder="Example: CS Supervisor" 
            class="glass-input px-3 py-2 text-sm text-foreground bg-transparent" 
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-semibold text-muted-foreground">Description</label>
          <textarea 
            v-model="roleDescription"
            placeholder="Describe the role's purpose..." 
            rows="3"
            class="glass-input px-3 py-2 text-sm text-foreground bg-transparent"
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
            <span class="text-sm font-bold text-foreground">{{ perm.module }}</span>
            <div class="md:col-span-3 flex gap-6">
              <label 
                v-for="act in perm.actions" 
                :key="act.name"
                class="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground select-none"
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
          class="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-lg shadow-primary/20"
        >
          Save Changes
        </button>
        <NuxtLink 
          to="/roles"
          class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground hover:text-foreground text-sm font-semibold rounded-xl transition-all"
        >
          Cancel
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
