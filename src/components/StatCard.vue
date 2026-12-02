<template>
  <div class="card-clinical p-5 flex flex-col justify-between transition-shadow hover:shadow-md">
    <div class="flex items-start justify-between gap-3">
      <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {{ label }}
      </span>
      <div
        v-if="icon"
        :class="toneClasses.iconBox"
        class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
      >
        <component :is="icon" class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
      </div>
    </div>

    <div class="mt-3">
      <div :class="toneClasses.value" class="font-heading text-3xl font-bold tracking-tight tabular-nums">
        {{ value }}
      </div>
      <div v-if="hint" class="mt-1 text-xs text-slate-500">
        {{ hint }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  hint: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
  tone: { type: String, default: 'neutral' } // 'neutral' | 'clinical' | 'success' | 'danger' | 'warning'
})

const toneClasses = computed(() => {
  switch (props.tone) {
    case 'clinical':
      return { iconBox: 'bg-sapphire-50 text-sapphire-700', value: 'text-sapphire-800' }
    case 'success':
      return { iconBox: 'bg-emerald-50 text-emerald-700', value: 'text-emerald-700' }
    case 'danger':
      return { iconBox: 'bg-rose-50 text-rose-700', value: 'text-rose-700' }
    case 'warning':
      return { iconBox: 'bg-amber-50 text-amber-700', value: 'text-amber-700' }
    default:
      return { iconBox: 'bg-slate-100 text-slate-700', value: 'text-slate-900' }
  }
})
</script>
