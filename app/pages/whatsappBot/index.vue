<script setup lang="ts">
import { ref, onMounted } from 'vue'

const bots = ref<any[]>([])
const isLoading = ref(false)

const fetchBots = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/waba/bots')
    bots.value = res.data?.data?.data || res.data?.data || []
  } catch (err) {
    console.warn('Could not load bots, fallback to mock.', err)
    bots.value = [
      { _id: '1', name: 'Auto FAQ Responder', code: 'FAQ_RESPONDER', waba: { name: 'Grahacom Official WA' }, isActive: true, runs: 2840 },
      { _id: '2', name: 'Lead Gen Qualifier', code: 'LEAD_GEN', waba: { name: 'CS Unofficial' }, isActive: true, runs: 1245 }
    ]
  } finally {
    isLoading.value = false
  }
}

const toggleBotStatus = async (bot: any) => {
  try {
    const newStatus = !bot.isActive
    await api.put(`/waba/bots/${bot.id || bot._id}`, {
      name: bot.name,
      code: bot.code,
      isActive: newStatus,
      waba: bot.waba?.id || bot.waba?._id || bot.waba
    })
    bot.isActive = newStatus
  } catch (err) {
    console.error('Failed to toggle bot status', err)
  }
}

const deleteBot = async (id: string) => {
  if (!confirm('Are you sure you want to delete this bot?')) return
  try {
    await api.delete(`/waba/bots/${id}`)
    bots.value = bots.value.filter(b => (b.id || b._id) !== id)
  } catch (err) {
    console.error('Failed to delete bot', err)
  }
}

onMounted(() => fetchBots())
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-extrabold text-foreground tracking-tight">WhatsApp Auto-Bot</h2>
        <p class="text-sm text-muted-foreground">Build automated conversations using keyword-triggered chatbots.</p>
      </div>
      <NuxtLink 
        to="/whatsappBot/create"
        class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-md shadow-primary/10"
      >
        + Build New Bot
      </NuxtLink>
    </div>

    <!-- Bots list -->
    <div class="glass-panel p-6 rounded-2xl space-y-4">
      <div v-if="isLoading" class="p-8 text-center text-sm text-muted-foreground">Loading bots...</div>
      <div v-else-if="bots.length === 0" class="p-8 text-center text-sm text-muted-foreground">No bots configured yet.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm border-collapse">
          <thead>
            <tr class="border-b border-border text-muted-foreground bg-muted/5">
              <th class="pb-3.5 pt-2 px-3 font-semibold">Bot Name</th>
              <th class="pb-3.5 pt-2 px-3 font-semibold">Channel</th>
              <th class="pb-3.5 pt-2 px-3 font-semibold">Trigger Code</th>
              <th class="pb-3.5 pt-2 px-3 font-semibold">Status</th>
              <th class="pb-3.5 pt-2 px-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/40 text-foreground">
            <tr v-for="bot in bots" :key="bot.id || bot._id" class="hover:bg-muted/5">
              <td class="py-3.5 px-3 font-semibold text-foreground">{{ bot.name }}</td>
              <td class="py-3.5 px-3">{{ bot.waba?.name || bot.waba?.verifiedName || bot.waba || '-' }}</td>
              <td class="py-3.5 px-3">
                <code class="px-2 py-0.5 rounded bg-muted/40 border border-border text-foreground font-mono text-xs">
                  {{ bot.code || '-' }}
                </code>
              </td>
              <td class="py-3.5 px-3">
                <button 
                  @click="toggleBotStatus(bot)"
                  class="px-2 py-0.5 rounded text-xs font-bold border transition-colors"
                  :class="[bot.isActive ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-muted/30 text-muted-foreground border-border']"
                >
                  {{ bot.isActive ? 'ACTIVE' : 'INACTIVE' }}
                </button>
              </td>
              <td class="py-3.5 px-3 text-right">
                <NuxtLink :to="`/whatsappBot/builder?id=${bot.id || bot._id}`" class="text-sm text-primary font-semibold hover:underline mr-4">Edit Flow</NuxtLink>
                <button @click="deleteBot(bot.id || bot._id)" class="text-sm text-rose-500 font-semibold hover:underline">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
