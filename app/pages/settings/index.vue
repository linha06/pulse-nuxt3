<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-extrabold tracking-tight">System Settings</h2>
      <p class="text-xs text-muted-foreground">Configure agency profiles, operating hours, and security parameters.</p>
    </div>

    <div class="glass-panel p-6 rounded-2xl space-y-6">
      <div class="space-y-4">
        <h3 class="text-sm font-bold border-b border-border pb-3">Company Profile</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-[10px] font-semibold text-muted-foreground">Company Name</label>
            <input type="text" value="Pulse Omnichannel Business" class="glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-[10px] font-semibold text-muted-foreground">Business Email</label>
            <input type="email" value="support@pulseomni.id" class="glass-input px-3 py-2 text-xs text-foreground bg-transparent" />
          </div>
        </div>
      </div>

      <div class="space-y-4 pt-4">
        <h3 class="text-sm font-bold border-b border-border pb-3">CS Operating Hours</h3>
        
        <div class="flex items-center gap-4">
          <label class="flex items-center gap-2 cursor-pointer text-xs text-muted-foreground select-none">
            <input type="checkbox" checked class="w-4 h-4 rounded border-border bg-transparent accent-primary text-primary focus:ring-primary/20" />
            Enable Out-of-Hours Auto-Responder
          </label>
        </div>
      </div>

      <button class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-opacity-95 transition-all shadow-lg shadow-primary/20">
        Save Settings
      </button>
    </div>
  </div>
</template>
