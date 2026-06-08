<script setup lang="ts">
import { ref } from 'vue'

const autoRouting = ref('round-robin') // round-robin, workload, manual
const categories = ref(['Technical Support', 'Sales Inquiry', 'General Question', 'Billing Issue'])
const newCategory = ref('')

const addCategory = () => {
  if (newCategory.value.trim()) {
    categories.value.push(newCategory.value.trim())
    newCategory.value = ''
  }
}

const removeCategory = (index: number) => {
  categories.value.splice(index, 1)
}
</script>

<template>
  <div class="space-y-6 max-w-4xl">
    
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-xl font-extrabold tracking-tight">Ticketing Configuration</h2>
        <p class="text-xs text-muted-foreground">Configure ticket categories, priority levels, and automatic agent assignment policies.</p>
      </div>
      <NuxtLink 
        to="/tickets"
        class="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 border border-border text-foreground hover:text-foreground text-xs font-semibold rounded-xl transition-all"
      >
        Back to Ticket Dashboard
      </NuxtLink>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      <!-- Auto routing / Transfer Rules -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col gap-5">
        <h3 class="text-sm font-bold border-b border-border pb-3">Auto-Routing Policy</h3>
        
        <p class="text-[10px] text-muted-foreground leading-relaxed">
          Determine how new tickets are automatically distributed to active (Online) customer service agents.
        </p>

        <div class="space-y-3">
          <!-- Option 1 -->
          <label class="flex items-start gap-3 p-3 bg-muted/20 border border-border rounded-xl cursor-pointer hover:border-primary/20 transition-all select-none">
            <input 
              v-model="autoRouting"
              type="radio" 
              value="round-robin" 
              name="routing"
              class="w-4 h-4 mt-0.5 accent-primary" 
            />
            <div class="flex flex-col text-left">
              <span class="text-xs font-bold text-foreground">Round Robin (Even Distribution)</span>
              <span class="text-[10px] text-muted-foreground">Distributes new tickets sequentially one by one to each online agent.</span>
            </div>
          </label>

          <!-- Option 2 -->
          <label class="flex items-start gap-3 p-3 bg-muted/20 border border-border rounded-xl cursor-pointer hover:border-primary/20 transition-all select-none">
            <input 
              v-model="autoRouting"
              type="radio" 
              value="workload" 
              name="routing"
              class="w-4 h-4 mt-0.5 accent-primary" 
            />
            <div class="flex flex-col text-left">
              <span class="text-xs font-bold text-foreground">Workload-Based (Least Loaded)</span>
              <span class="text-[10px] text-muted-foreground">Assigns incoming tickets to agents with the fewest active tickets.</span>
            </div>
          </label>

          <!-- Option 3 -->
          <label class="flex items-start gap-3 p-3 bg-muted/20 border border-border rounded-xl cursor-pointer hover:border-primary/20 transition-all select-none">
            <input 
              v-model="autoRouting"
              type="radio" 
              value="manual" 
              name="routing"
              class="w-4 h-4 mt-0.5 accent-primary" 
            />
            <div class="flex flex-col text-left">
              <span class="text-xs font-bold text-foreground">Manual Assignment (Unassigned Queue)</span>
              <span class="text-[10px] text-muted-foreground">Incoming tickets go to a shared queue for manual assignment by supervisors.</span>
            </div>
          </label>
        </div>
      </div>

      <!-- Categories Settings -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col gap-5">
        <h3 class="text-sm font-bold border-b border-border pb-3">Ticket Categories</h3>
        
        <!-- Add Category Form -->
        <div class="flex gap-2">
          <input 
            v-model="newCategory"
            type="text" 
            placeholder="New category (e.g. Refund Issue)" 
            @keydown.enter="addCategory"
            class="flex-1 glass-input px-3 py-2 text-xs text-foreground bg-transparent" 
          />
          <button 
            @click="addCategory"
            class="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 shadow-md shadow-primary/20"
          >
            Add
          </button>
        </div>

        <!-- Categories List -->
        <div class="space-y-2">
          <div 
            v-for="(cat, idx) in categories" 
            :key="cat"
            class="flex items-center justify-between p-3 bg-muted/20 border border-border rounded-xl"
          >
            <span class="text-xs font-bold text-foreground">{{ cat }}</span>
            <button @click="removeCategory(idx)" class="text-[10px] text-rose-400 font-bold hover:underline">Delete</button>
          </div>
        </div>
      </div>

    </div>

  </div>
</template>
