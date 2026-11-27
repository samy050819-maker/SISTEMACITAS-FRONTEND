<template>
  <header v-if="isAuthenticated" class="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-3">
        <!-- Brand -->
        <div class="flex items-center gap-3 shrink-0">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-clinical-700 to-clinical-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            +
          </div>
          <div>
            <span class="text-base font-bold bg-gradient-to-r from-clinical-800 to-clinical-600 bg-clip-text text-transparent">
              MediCitas
            </span>
            <span class="hidden xl:inline-block ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {{ rolLabel }}
            </span>
          </div>
        </div>

        <!-- Navigation Links filtered by role -->
        <nav class="hidden lg:flex items-center gap-1 overflow-x-auto">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            v-slot="{ isActive }"
            class="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
            :class="isActive ? 'bg-clinical-50 text-clinical-700 font-semibold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'"
          >
            {{ item.icon }} {{ item.label }}
          </RouterLink>
        </nav>

        <!-- User session info & logout -->
        <div class="flex items-center gap-3 shrink-0">
          <div class="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            <div class="text-xs leading-tight">
              <div class="font-semibold text-slate-800 max-w-[160px] truncate">
                {{ currentUser?.nombreCompleto }}
              </div>
              <div class="text-[10px] text-slate-500">
                {{ rolLabel }} <span v-if="currentUser?.numeroDocumento">· Doc {{ currentUser.numeroDocumento }}</span>
              </div>
            </div>
          </div>

          <button
            @click="logout"
            class="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-slate-700 text-xs font-semibold transition"
          >
            Salir
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Nav -->
    <div class="lg:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-1 overflow-x-auto text-xs">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="px-2.5 py-1 rounded text-slate-700 hover:bg-slate-100 whitespace-nowrap"
      >
        {{ item.icon }} {{ item.label }}
      </RouterLink>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { isAuthenticated, currentUser, userRole, clearSession } from '../services/state'

const router = useRouter()

const ALL_ITEMS = [
  { to: '/agendar', icon: '📅', label: 'Agendar Cita', roles: ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'] },
  { to: '/gestion', icon: '📋', label: 'Citas', roles: ['PACIENTE', 'MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'] },
  { to: '/agendas', icon: '🗓️', label: 'Agendas', roles: ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'] },
  { to: '/historias', icon: '🩺', label: 'Historias', roles: ['MEDICO', 'ADMINISTRADOR', 'PACIENTE'] },
  { to: '/farmacia', icon: '💊', label: 'Farmacia', roles: ['FARMACEUTICO', 'ADMINISTRADOR', 'PACIENTE'] },
  { to: '/reportes', icon: '📊', label: 'Reportes', roles: ['ADMINISTRADOR'] },
  { to: '/auditoria', icon: '🛡️', label: 'Auditoría', roles: ['ADMINISTRADOR'] },
  { to: '/usuarios', icon: '👥', label: 'Usuarios', roles: ['ADMINISTRADOR'] }
]

const navItems = computed(() =>
  ALL_ITEMS.filter((item) => item.roles.includes(userRole.value))
)

const rolLabel = computed(() => {
  switch (userRole.value) {
    case 'PACIENTE': return 'Paciente'
    case 'MEDICO': return 'Médico'
    case 'FARMACEUTICO': return 'Farmacéutico'
    case 'RECEPCIONISTA': return 'Recepcionista'
    case 'ADMINISTRADOR': return 'Administrador'
    default: return userRole.value
  }
})

function logout() {
  clearSession()
  router.push('/login')
}
</script>
