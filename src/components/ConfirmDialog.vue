<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      @keydown.esc="onCancel"
    >
      <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-elevated overflow-hidden overscroll-contain">
        <div class="p-6 flex items-start gap-4">
          <div
            :class="danger ? 'bg-rose-100 text-rose-700' : 'bg-sapphire-50 text-sapphire-700'"
            class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          >
            <AlertTriangle v-if="danger" class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
            <HelpCircle v-else class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
          </div>

          <div class="min-w-0 flex-1">
            <h3 :id="titleId" class="font-heading text-base font-bold text-slate-900">
              {{ title }}
            </h3>
            <p class="text-sm text-slate-600 mt-1 leading-relaxed">
              {{ message }}
            </p>
          </div>
        </div>

        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            @click="onCancel"
            :disabled="loading"
            class="btn-secondary py-2"
          >
            {{ cancelLabel }}
          </button>
          <button
            type="button"
            @click="onConfirm"
            :disabled="loading"
            :class="danger
              ? 'bg-rose-600 hover:bg-rose-700 text-white'
              : 'bg-sapphire-800 hover:bg-sapphire-600 text-white'"
            class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            {{ loading ? 'Procesando…' : confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { AlertTriangle, HelpCircle } from 'lucide-vue-next'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Confirmar acción' },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Confirmar' },
  cancelLabel: { type: String, default: 'Cancelar' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel'])
const titleId = `confirm-title-${Math.random().toString(36).slice(2, 8)}`

function onCancel() {
  emit('cancel')
}

function onConfirm() {
  emit('confirm')
}
</script>
