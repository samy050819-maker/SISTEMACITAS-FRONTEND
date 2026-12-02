<template>
  <div class="mb-6 bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
    <div class="flex items-center justify-between gap-2 mb-2.5">
      <span class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
        <Zap class="w-3.5 h-3.5 text-clinical-600" :stroke-width="2" aria-hidden="true" />
        <span>Usuarios de prueba <span class="font-normal text-slate-400">(clic para rellenar)</span></span>
      </span>
      <span class="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
        Solo dev
      </span>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <button
        v-for="(cuenta, idx) in CUENTAS_DEMO"
        :key="cuenta.rol"
        type="button"
        @click="seleccionarCuenta(cuenta)"
        :aria-pressed="seleccionado === cuenta.rol"
        :class="[
          idx === CUENTAS_DEMO.length - 1 ? 'col-span-2 sm:col-span-1' : '',
          seleccionado === cuenta.rol
            ? 'bg-sapphire-50 border-sapphire-600 text-sapphire-800 ring-1 ring-sapphire-600'
            : 'border-slate-200 bg-white hover:border-clinical-400 hover:bg-clinical-50/50 text-slate-800'
        ]"
        class="text-left p-2 rounded-xl border transition duration-150 flex items-center gap-2 min-w-0"
      >
        <div
          :class="seleccionado === cuenta.rol ? 'bg-sapphire-600 text-white' : cuenta.badgeClass"
          class="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors"
        >
          {{ cuenta.initial }}
        </div>
        <div class="min-w-0">
          <div class="text-xs font-semibold leading-none truncate">{{ cuenta.label }}</div>
          <div class="text-[10px] text-slate-400 font-mono mt-0.5 truncate" translate="no">
            {{ cuenta.usuario }}
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Zap } from 'lucide-vue-next'

const emit = defineEmits(['select'])
const seleccionado = ref('')

const CUENTAS_DEMO = [
  { rol: 'ADMINISTRADOR', label: 'Administrador', initial: 'A', usuario: 'demo.admin', contrasena: 'Demo2026*', badgeClass: 'bg-indigo-100 text-indigo-700' },
  { rol: 'MEDICO', label: 'Médico', initial: 'M', usuario: 'demo.medico', contrasena: 'Demo2026*', badgeClass: 'bg-blue-100 text-blue-700' },
  { rol: 'RECEPCIONISTA', label: 'Recepción', initial: 'R', usuario: 'demo.recepcion', contrasena: 'Demo2026*', badgeClass: 'bg-sky-100 text-sky-700' },
  { rol: 'FARMACEUTICO', label: 'Farmacéutico', initial: 'F', usuario: 'demo.farmacia', contrasena: 'Demo2026*', badgeClass: 'bg-violet-100 text-violet-700' },
  { rol: 'PACIENTE', label: 'Paciente', initial: 'P', usuario: 'demo.paciente', contrasena: 'Demo2026*', badgeClass: 'bg-purple-100 text-purple-700' }
]

function seleccionarCuenta(cuenta) {
  seleccionado.value = cuenta.rol
  emit('select', {
    identificador: cuenta.usuario,
    contrasena: cuenta.contrasena
  })
}
</script>
