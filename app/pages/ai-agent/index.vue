<script setup lang="ts">
import { ref } from 'vue'

const selectedModel = ref('gpt-4o')
const temperature = ref(0.7)
const maxTokens = ref(2048)
const knowledgeText = ref('')
const isSaving = ref(false)
const saveSuccess = ref(false)

const handleSaveConfig = () => {
  isSaving.value = true
  saveSuccess.value = false
  setTimeout(() => {
    isSaving.value = false
    saveSuccess.value = true
    setTimeout(() => {
      saveSuccess.value = false
    }, 2000)
  }, 1000)
}
</script>

<template>
  <div class="space-y-6 max-w-4xl">
    <div>
      <h2 class="text-xl font-extrabold tracking-tight text-foreground">AI Agent Configuration</h2>
      <p class="text-xs text-muted-foreground">Configure LLM model parameters and knowledge bases for your Smart CS Agent.</p>
    </div>

    <!-- Alert Success -->
    <div v-if="saveSuccess" class="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
      <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>AI Agent configuration saved successfully.</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      <!-- LLM Parameters -->
      <div class="md:col-span-1 glass-panel p-6 rounded-2xl flex flex-col gap-5">
        <h3 class="text-sm font-bold border-b border-border pb-3">Model Parameters</h3>

        <!-- Model Choice -->
        <div class="flex flex-col gap-1.5">
          <label class="text-[10px] font-semibold text-muted-foreground">LLM Model Provider</label>
          <select 
            v-model="selectedModel"
            class="w-full bg-transparent border border-border rounded-lg px-2.5 py-2 text-xs text-foreground outline-none focus:border-primary/50"
          >
            <option value="gpt-4o">OpenAI GPT-4o (Recommended)</option>
            <option value="claude-3-5">Anthropic Claude 3.5 Sonnet</option>
            <option value="llama-3">Ollama Llama-3 (On-Premise Local)</option>
          </select>
        </div>

        <!-- Temperature Slider -->
        <div class="flex flex-col gap-1.5">
          <div class="flex justify-between items-center text-[10px] text-muted-foreground">
            <span>Temperature (Creativity)</span>
            <span class="font-mono text-primary font-bold">{{ temperature }}</span>
          </div>
          <input 
            v-model.number="temperature"
            type="range" 
            min="0" 
            max="1.2" 
            step="0.1" 
            class="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary" 
          />
        </div>

        <!-- Max Tokens -->
        <div class="flex flex-col gap-1.5">
          <label class="text-[10px] font-semibold text-muted-foreground">Max Expiration Tokens</label>
          <input 
            v-model.number="maxTokens"
            type="number" 
            class="glass-input px-3 py-2 text-xs text-foreground bg-transparent" 
          />
        </div>
      </div>

      <!-- Knowledge Base Editor -->
      <div class="md:col-span-2 glass-panel p-6 rounded-2xl flex flex-col gap-5">
        <h3 class="text-sm font-bold border-b border-border pb-3">Knowledge Base</h3>

        <p class="text-[10px] text-muted-foreground leading-relaxed">
          Paste business guidelines, product return policies, or FAQ lists in the field below.
          The AI Agent will use this text as the primary reference database to answer customer inquiries.
        </p>

        <div class="flex flex-col gap-1.5 flex-1">
          <textarea 
            v-model="knowledgeText"
            placeholder="Example: We are a children's clothing retail business. Product returns are accepted within 3 days. Our store address is 12 Main St..." 
            rows="10"
            class="flex-1 glass-input p-4 text-xs text-foreground bg-transparent"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button 
            @click="handleSaveConfig"
            :disabled="isSaving"
            class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-lg shadow-primary/20 flex items-center gap-1.5 disabled:opacity-50"
          >
            <span v-if="isSaving" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            <span>{{ isSaving ? 'Saving...' : 'Save Configuration' }}</span>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>
