<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-extrabold text-foreground tracking-tight">Analytics & Reports</h2>
      <p class="text-xs text-muted-foreground">Analyze message statistics, campaign delivery, and your agent SLA performance.</p>
    </div>

    <!-- Analytics Dashboard Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      <!-- Card 1 -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col gap-2">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider">Messages Sent (This Month)</h4>
        <span class="text-2xl font-extrabold text-foreground font-mono">148,250</span>
        <div class="text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1 font-semibold mt-1">
          <span>↑ 12.5%</span> <span class="text-muted-foreground">vs last month</span>
        </div>
      </div>

      <!-- Card 2 -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col gap-2">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider">Agent SLA Response Ratio</h4>
        <span class="text-2xl font-extrabold text-emerald-500 dark:text-emerald-400 font-mono">94.8%</span>
        <div class="text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1 font-semibold mt-1">
          <span>↑ 1.2%</span> <span class="text-muted-foreground">vs 90% target</span>
        </div>
      </div>

      <!-- Card 3 -->
      <div class="glass-panel p-6 rounded-2xl flex flex-col gap-2">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider">Average Resolution Time</h4>
        <span class="text-2xl font-extrabold text-foreground font-mono">12m 45s</span>
        <div class="text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1 font-semibold mt-1">
          <span>↓ 4.2m</span> <span class="text-muted-foreground">faster</span>
        </div>
      </div>

    </div>

    <!-- Chart Placeholder Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Chart 1 -->
      <div class="glass-panel p-6 rounded-2xl space-y-4 text-center min-h-64 flex flex-col justify-between">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider text-left">Daily Conversation Volume</h4>
        
        <!-- Simulated HTML Chart -->
        <div class="flex items-end justify-between h-36 px-4">
          <div class="w-8 bg-primary/20 hover:bg-primary/40 rounded-t-lg h-[40%] transition-all relative group">
            <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900 text-white dark:bg-slate-950 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">120</span>
          </div>
          <div class="w-8 bg-primary/20 hover:bg-primary/40 rounded-t-lg h-[65%] transition-all relative group">
            <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900 text-white dark:bg-slate-950 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">185</span>
          </div>
          <div class="w-8 bg-primary/30 hover:bg-primary/50 rounded-t-lg h-[50%] transition-all relative group">
            <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900 text-white dark:bg-slate-950 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">150</span>
          </div>
          <div class="w-8 bg-primary/40 hover:bg-primary/60 rounded-t-lg h-[80%] transition-all relative group">
            <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900 text-white dark:bg-slate-950 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">240</span>
          </div>
          <div class="w-8 bg-primary/60 hover:bg-primary/80 rounded-t-lg h-[95%] transition-all relative group">
            <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900 text-white dark:bg-slate-950 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">310</span>
          </div>
        </div>

        <div class="flex justify-between text-[10px] text-muted-foreground px-4 font-medium">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
        </div>
      </div>

      <!-- Chart 2 -->
      <div class="glass-panel p-6 rounded-2xl space-y-4 text-center min-h-64 flex flex-col justify-between">
        <h4 class="text-xs font-bold text-muted-foreground uppercase tracking-wider text-left">Incoming Message Distribution by Channel</h4>
        
        <div class="space-y-3 p-4">
          <!-- WhatsApp Official -->
          <div class="space-y-1 text-left">
            <div class="flex justify-between text-[10px] text-foreground font-semibold">
              <span>WhatsApp Official</span>
              <span>72%</span>
            </div>
            <div class="w-full bg-muted/40 h-2 rounded-full overflow-hidden border border-border">
              <div class="bg-emerald-500 h-full rounded-full" style="width: 72%"></div>
            </div>
          </div>
          
          <!-- WhatsApp Unofficial -->
          <div class="space-y-1 text-left">
            <div class="flex justify-between text-[10px] text-foreground font-semibold">
              <span>WhatsApp Unofficial</span>
              <span>18%</span>
            </div>
            <div class="w-full bg-muted/40 h-2 rounded-full overflow-hidden border border-border">
              <div class="bg-teal-500 h-full rounded-full" style="width: 18%"></div>
            </div>
          </div>

          <!-- Telegram -->
          <div class="space-y-1 text-left">
            <div class="flex justify-between text-[10px] text-foreground font-semibold">
              <span>Telegram Bot</span>
              <span>10%</span>
            </div>
            <div class="w-full bg-muted/40 h-2 rounded-full overflow-hidden border border-border">
              <div class="bg-sky-500 h-full rounded-full" style="width: 10%"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
