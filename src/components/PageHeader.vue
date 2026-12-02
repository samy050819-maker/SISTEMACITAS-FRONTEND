<template>
  <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div class="min-w-0">
      <div v-if="eyebrow" class="text-[11px] font-bold uppercase tracking-wider text-sapphire-700 mb-1">
        {{ eyebrow }}
      </div>
      <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight leading-tight">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="text-sm text-slate-500 mt-1 max-w-2xl">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2.5 shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' }
})
</script>
