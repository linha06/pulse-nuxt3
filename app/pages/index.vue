<script setup lang="ts">
definePageMeta({
  middleware: [
    function (to: any, from: any) {
      return navigateTo('/dashboard')
    }
  ]
})
</script>
<template>
  <div class="flex items-center justify-center min-h-screen bg-slate-950 text-slate-200">
    <div class="animate-pulse text-lg font-medium">Redirecting to Dashboard...</div>
  </div>
</template>
