<script setup lang="ts">
import { ref } from 'vue'

const permissions = ref([
  { name: 'chat.read', module: 'Chat Center', description: 'Read customer chat history in multi-inbox.' },
  { name: 'chat.write', module: 'Chat Center', description: 'Send text messages, HSM templates, and media attachments.' },
  { name: 'channels.write', module: 'Channels', description: 'Add, modify, and delete WABA, Telegram, and Email integrations.' },
  { name: 'campaigns.write', module: 'Campaigns', description: 'Upload recipient list (Excel/CSV/API) and release broadcast blasts.' },
  { name: 'tickets.delete', module: 'Tickets', description: 'Close and delete tickets from the queue permanently.' }
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-extrabold text-foreground tracking-tight">Permissions List</h2>
      <p class="text-sm text-muted-foreground">List of granular system access permissions mapped to user roles.</p>
    </div>

    <div class="glass-panel p-6 rounded-2xl space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground">
              <th class="pb-3 font-semibold">Permission Key</th>
              <th class="pb-3 font-semibold">Module</th>
              <th class="pb-3 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="perm in permissions" :key="perm.name">
              <td class="py-3 font-mono font-semibold text-primary">{{ perm.name }}</td>
              <td class="py-3">{{ perm.module }}</td>
              <td class="py-3 text-muted-foreground">{{ perm.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
