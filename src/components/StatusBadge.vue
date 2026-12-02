<template>
  <span
    :class="badgeStyle.classes"
    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap"
  >
    <component :is="badgeStyle.icon" class="w-3.5 h-3.5 shrink-0" :stroke-width="2" aria-hidden="true" />
    <span>{{ label }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import {
  Clock,
  CheckCircle2,
  BadgeCheck,
  XCircle,
  UserX,
  CalendarCheck,
  CalendarX,
  History,
  FileText,
  PackageCheck,
  PackageMinus,
  Ban,
  ShieldCheck,
  PauseCircle,
  ShieldAlert,
  CircleDot
} from 'lucide-vue-next'

const props = defineProps({
  code: { type: [Number, String], default: null },
  label: { type: String, required: true }
})

const STATUS_MAP = {
  // Citas
  501: { classes: 'bg-clinical-50 text-clinical-700 border-clinical-200', icon: Clock },
  502: { classes: 'bg-sapphire-50 text-sapphire-800 border-sapphire-200', icon: CheckCircle2 },
  503: { classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: BadgeCheck },
  504: { classes: 'bg-rose-50 text-rose-800 border-rose-200', icon: XCircle },
  505: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: UserX },

  // Agendas
  401: { classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: CalendarCheck },
  402: { classes: 'bg-sky-50 text-sky-800 border-sky-200', icon: Clock },
  403: { classes: 'bg-rose-50 text-rose-800 border-rose-200', icon: CalendarX },
  404: { classes: 'bg-slate-100 text-slate-700 border-slate-200', icon: History },

  // Recetas
  601: { classes: 'bg-sky-50 text-sky-800 border-sky-200', icon: FileText },
  602: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: PackageMinus },
  603: { classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: PackageCheck },
  604: { classes: 'bg-rose-50 text-rose-800 border-rose-200', icon: Ban },

  // Usuarios
  201: { classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: ShieldCheck },
  202: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: PauseCircle },
  203: { classes: 'bg-rose-50 text-rose-800 border-rose-200', icon: ShieldAlert }
}

const badgeStyle = computed(() => {
  const numCode = props.code !== null && props.code !== '' ? Number(props.code) : null
  if (numCode && STATUS_MAP[numCode]) {
    return STATUS_MAP[numCode]
  }
  return { classes: 'bg-slate-100 text-slate-700 border-slate-200', icon: CircleDot }
})
</script>
