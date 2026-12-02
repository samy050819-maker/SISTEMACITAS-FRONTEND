<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 -translate-y-1"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-1"
  >
    <div
      v-if="visible"
      :class="bannerClasses"
      class="rounded-xl p-4 mb-6 border shadow-card flex items-start justify-between gap-3"
      role="alert"
      aria-live="polite"
    >
      <div class="flex items-start gap-3 min-w-0">
        <div :class="iconWrapperClasses" class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
          <component :is="iconComponent" class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <h4 v-if="title" class="font-heading font-semibold text-sm leading-snug">
            {{ title }}
          </h4>
          <p class="text-sm mt-0.5 leading-relaxed whitespace-pre-line opacity-95">
            {{ message }}
          </p>
          <span
            v-if="oracleCode"
            class="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-white/80 border border-current/20 tabular-nums"
          >
            Ref. soporte: ORA-{{ oracleCode }}
          </span>
        </div>
      </div>

      <button
        type="button"
        @click="dismiss"
        class="rounded-lg p-1.5 opacity-60 hover:opacity-100 hover:bg-black/5 transition-colors shrink-0"
        aria-label="Cerrar notificación"
      >
        <X class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next'

const props = defineProps({
  visible: { type: Boolean, default: false },
  type: { type: String, default: 'info' }, // 'success' | 'error' | 'warning' | 'info'
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  oracleCode: { type: [Number, String], default: null }
})

const emit = defineEmits(['close'])

const iconComponent = computed(() => {
  switch (props.type) {
    case 'success':
      return CheckCircle2
    case 'error':
      return AlertCircle
    case 'warning':
      return AlertTriangle
    default:
      return Info
  }
})

const bannerClasses = computed(() => {
  switch (props.type) {
    case 'success':
      return 'bg-emerald-50/90 text-emerald-950 border-emerald-200'
    case 'error':
      return 'bg-rose-50/90 text-rose-950 border-rose-200'
    case 'warning':
      return 'bg-amber-50/90 text-amber-950 border-amber-200'
    default:
      return 'bg-clinical-50 text-clinical-900 border-clinical-200'
  }
})

const iconWrapperClasses = computed(() => {
  switch (props.type) {
    case 'success':
      return 'bg-emerald-100 text-emerald-700'
    case 'error':
      return 'bg-rose-100 text-rose-700'
    case 'warning':
      return 'bg-amber-100 text-amber-700'
    default:
      return 'bg-clinical-100 text-clinical-700'
  }
})

function dismiss() {
  emit('close')
}
</script>
