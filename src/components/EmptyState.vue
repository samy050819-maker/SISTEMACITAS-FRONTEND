<template>
  <div class="py-12 px-6 text-center flex flex-col items-center justify-center">
    <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
      <component :is="icon" class="w-6 h-6" :stroke-width="1.75" aria-hidden="true" />
    </div>
    <h3 class="font-heading text-sm font-semibold text-slate-800">
      {{ title }}
    </h3>
    <p v-if="description" class="text-xs text-slate-500 mt-1 max-w-sm">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup>
import { Inbox } from 'lucide-vue-next'

defineProps({
  icon: { type: [Object, Function], default: () => Inbox },
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>
