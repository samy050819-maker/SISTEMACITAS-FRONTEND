<template>
  <div v-if="isAuthenticated" class="min-h-screen flex ambient-bg text-slate-900">
    <!-- Mobile Drawer Backdrop -->
    <div
      v-if="mobileMenuOpen"
      @click="mobileMenuOpen = false"
      class="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
      aria-hidden="true"
    ></div>

    <!-- Sidebar (Desktop static + Mobile slide-over) -->
    <aside
      :class="[
        sidebarCollapsed ? 'lg:w-[82px]' : 'lg:w-72',
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
      class="fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-[width,transform] duration-200 ease-out overscroll-contain lg:static lg:shrink-0"
      aria-label="Navegación principal"
    >
      <div class="flex-1 overflow-y-auto">
        <!-- Clinic Brand Header -->
        <div class="h-16 px-5 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <RouterLink
            :to="homeRoute"
            class="flex items-center gap-3.5 min-w-0"
            @click="mobileMenuOpen = false"
          >
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sapphire-700 via-sapphire-600 to-clinical-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-sapphire-800/25">
              <BrandLogo class="w-6 h-6" />
            </div>
            <div v-show="!sidebarCollapsed" class="min-w-0">
              <span class="font-heading text-lg font-bold text-slate-900 block leading-none tracking-tight">
                VitaNexo
              </span>
              <span class="text-[11px] text-sapphire-700/90 font-semibold uppercase tracking-wider block mt-1 truncate">
                Ecosistema Clínico
              </span>
            </div>
          </RouterLink>

          <!-- Collapse button (Desktop) -->
          <button
            type="button"
            @click="toggleCollapse"
            class="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            :aria-label="sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'"
            :title="sidebarCollapsed ? 'Expandir menú' : 'Contraer menú'"
          >
            <PanelLeftOpen v-if="sidebarCollapsed" class="w-4 h-4" :stroke-width="1.75" />
            <PanelLeftClose v-else class="w-4 h-4" :stroke-width="1.75" />
          </button>

          <!-- Close button (Mobile) -->
          <button
            type="button"
            @click="mobileMenuOpen = false"
            class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Cerrar menú"
          >
            <X class="w-5 h-5" :stroke-width="1.75" />
          </button>
        </div>

        <!-- Navigation Groups -->
        <nav class="p-4 space-y-6">
          <div v-for="group in navGroups" :key="group.title">
            <div
              v-if="!sidebarCollapsed"
              class="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              {{ group.title }}
            </div>
            <div v-else class="border-t border-slate-100 my-2 mx-2"></div>

            <div class="space-y-1">
              <RouterLink
                v-for="item in group.items"
                :key="item.to"
                :to="item.to"
                v-slot="{ isActive }"
                @click="mobileMenuOpen = false"
                class="group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                :class="isActive
                  ? 'bg-gradient-to-r from-sapphire-50 to-clinical-50/70 text-sapphire-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'"
                :title="sidebarCollapsed ? item.label : undefined"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <component
                    :is="item.icon"
                    class="w-[18px] h-[18px] shrink-0 transition-colors"
                    :class="isActive ? 'text-sapphire-700' : 'text-slate-400 group-hover:text-slate-600'"
                    :stroke-width="1.9"
                    aria-hidden="true"
                  />
                  <span v-show="!sidebarCollapsed" class="truncate" :class="{ 'font-bold text-sapphire-900': isActive }">
                    {{ item.label }}
                  </span>
                </div>

                <!-- Right indicator or Stitch pill badge -->
                <template v-if="!sidebarCollapsed">
                  <span
                    v-if="isActive"
                    class="w-1.5 h-4 bg-gradient-to-b from-sapphire-600 to-clinical-600 rounded-full shrink-0"
                    aria-hidden="true"
                  ></span>
                  <span
                    v-else-if="item.badgeText"
                    :class="item.badgeClass"
                    class="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  >
                    {{ item.badgeText }}
                  </span>
                </template>
              </RouterLink>
            </div>
          </div>
        </nav>
      </div>

      <!-- Sidebar Footer / Live Oracle Status & Logout -->
      <div class="p-4 border-t border-slate-100 space-y-2.5 shrink-0">
        <div
          v-if="!sidebarCollapsed"
          class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="relative flex h-2.5 w-2.5 shrink-0">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-sapphire-500 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-sapphire-600"></span>
            </div>
            <div class="min-w-0">
              <div class="text-xs font-semibold text-slate-700 leading-tight truncate">Oracle PL/SQL</div>
              <div class="text-[11px] text-slate-400 truncate">Conectado · v2.0</div>
            </div>
          </div>
          <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 shrink-0">
            LIVE
          </span>
        </div>

        <button
          type="button"
          @click="logout"
          class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
          :title="sidebarCollapsed ? 'Cerrar sesión' : undefined"
        >
          <LogOut class="w-4 h-4 shrink-0" :stroke-width="1.85" aria-hidden="true" />
          <span v-show="!sidebarCollapsed">Cerrar sesión</span>
        </button>
      </div>
    </aside>

    <!-- Main Column -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Topbar Header (Stitch Model) -->
      <header class="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            @click="mobileMenuOpen = true"
            class="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Abrir menú de navegación"
          >
            <Menu class="w-5 h-5" :stroke-width="1.85" />
          </button>

          <div class="flex items-center gap-2 text-sm min-w-0">
            <h2 class="font-heading font-bold text-slate-900 truncate">
              {{ currentRouteTitle }}
            </h2>
            <span class="hidden sm:inline text-slate-300">/</span>
            <span class="hidden sm:inline text-slate-500 font-normal truncate">
              Portal VitaNexo
            </span>
          </div>
        </div>

        <!-- Action items & User info -->
        <div class="flex items-center gap-3 sm:gap-4 shrink-0">
          <!-- Search bar with Cmd+K -->
          <form
            v-if="canSearchCitas"
            @submit.prevent="ejecutarBusquedaGlobal"
            class="hidden md:flex items-center relative w-64 lg:w-80"
          >
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
            <input
              ref="globalSearchInput"
              v-model="globalSearch"
              type="text"
              placeholder="Buscar paciente, cita o médico..."
              aria-label="Búsqueda rápida"
              class="w-full pl-9 pr-12 py-2 text-xs rounded-xl bg-slate-100/80 border border-transparent focus:border-sapphire-600 focus:bg-white focus:ring-2 focus:ring-sapphire-600/20 text-slate-700 placeholder-slate-400 transition-all focus:outline-none"
            />
            <kbd class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-xs pointer-events-none">
              ⌘K
            </kbd>
          </form>

          <!-- Role Badge -->
          <span class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-xs font-semibold">
            <span class="w-1.5 h-1.5 rounded-full bg-sapphire-600"></span>
            {{ rolShortLabel }}
          </span>

          <!-- Notification Bell + Popover -->
          <div class="relative" ref="notifContainerRef">
            <button
              type="button"
              @click="toggleNotifications"
              class="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Ver notificaciones clínicas"
              :aria-expanded="notifOpen"
            >
              <Bell class="w-5 h-5" :stroke-width="1.85" aria-hidden="true" />
              <span
                v-if="notifSummary.totalAlertas > 0"
                class="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"
              ></span>
            </button>

            <!-- Notification Popover (Level 2) -->
            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 translate-y-1 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 translate-y-1 scale-95"
            >
              <div
                v-if="notifOpen"
                class="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-elevated overflow-hidden z-50"
              >
                <div class="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="font-heading text-xs font-bold text-slate-900">Centro de notificaciones</span>
                    <span class="px-2 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-[10px] font-bold tabular-nums">
                      {{ notifSummary.totalAlertas }}
                    </span>
                  </div>
                  <button
                    type="button"
                    @click="cargarNotificaciones"
                    :disabled="cargandoNotifs"
                    class="text-[11px] font-semibold text-sapphire-700 hover:text-sapphire-900 inline-flex items-center gap-1"
                  >
                    <RefreshCw class="w-3 h-3" :class="{ 'animate-spin': cargandoNotifs }" aria-hidden="true" />
                    <span>Sincronizar</span>
                  </button>
                </div>

                <div class="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  <div v-if="notifSummary.notificaciones.length === 0" class="py-8 px-4 text-center text-xs text-slate-500">
                    Sin alertas o notificaciones pendientes en este momento.
                  </div>
                  <button
                    v-for="(n, idx) in notifSummary.notificaciones"
                    :key="(n.tipo || 'n') + '-' + (n.idRef || idx)"
                    type="button"
                    @click="navegarNotificacion(n)"
                    class="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3"
                  >
                    <span
                      class="w-2 h-2 rounded-full mt-1.5 shrink-0"
                      :class="n.severidad === 'danger' ? 'bg-rose-500' : n.severidad === 'warning' ? 'bg-amber-500' : 'bg-sapphire-600'"
                    ></span>
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-semibold text-slate-900 leading-snug">{{ n.titulo }}</p>
                      <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{{ n.mensaje }}</p>
                    </div>
                  </button>
                </div>
              </div>
            </Transition>
          </div>

          <div class="h-6 w-px bg-slate-200 hidden sm:block"></div>

          <!-- User Profile Pill -->
          <div class="flex items-center gap-3 pl-1">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sapphire-700 via-sapphire-600 to-clinical-600 text-white font-heading font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-sapphire-100 shadow-sm">
              {{ userInitials }}
            </div>
            <div class="hidden lg:block text-left min-w-0 max-w-[160px] leading-tight">
              <div class="text-xs font-bold text-slate-800 truncate">
                {{ currentUser?.nombreCompleto }}
              </div>
              <div class="text-[11px] text-slate-500 font-medium truncate">
                {{ rolLabel }}
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Page Content Slot -->
      <main class="flex-1 overflow-y-auto">
        <slot />
      </main>

      <footer class="bg-white border-t border-slate-200/80 py-3.5 px-6 text-xs text-slate-500">
        <div class="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>VitaNexo &copy; 2026 — Ecosistema Clínico Integral</p>
          <p class="text-[11px] text-slate-400">Sesión protegida · Oracle PL/SQL</p>
        </div>
      </footer>
    </div>
  </div>

  <!-- Unauthenticated Wrapper (Login / Registro) -->
  <div v-else class="min-h-screen flex flex-col ambient-bg text-slate-900">
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  CalendarPlus,
  ClipboardList,
  CalendarDays,
  Stethoscope,
  Pill,
  Package,
  BarChart3,
  ShieldCheck,
  Users,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  RefreshCw
} from 'lucide-vue-next'
import BrandLogo from './BrandLogo.vue'
import api from '../services/api'
import {
  isAuthenticated,
  currentUser,
  userRole,
  clearSession,
  defaultRouteForRole
} from '../services/state'

const router = useRouter()
const route = useRoute()

const mobileMenuOpen = ref(false)
const sidebarCollapsed = ref(localStorage.getItem('vitanexo_sidebar_collapsed') === 'true')
const globalSearch = ref('')
const globalSearchInput = ref(null)

const notifOpen = ref(false)
const cargandoNotifs = ref(false)
const notifContainerRef = ref(null)
const notifSummary = reactive({
  totalAlertas: 0,
  stockCriticoCount: 0,
  recetasPendientesCount: 0,
  notificaciones: []
})

function toggleCollapse() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  localStorage.setItem('vitanexo_sidebar_collapsed', String(sidebarCollapsed.value))
}

const homeRoute = computed(() => defaultRouteForRole(userRole.value))
const isPaciente = computed(() => userRole.value === 'PACIENTE')
const canSearchCitas = computed(() =>
  ['PACIENTE', 'MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value)
)

function ejecutarBusquedaGlobal() {
  const q = globalSearch.value.trim()
  if (!q) return
  router.push({ path: '/gestion', query: { q } })
  globalSearch.value = ''
}

async function cargarNotificaciones() {
  if (!isAuthenticated.value) return
  cargandoNotifs.value = true
  try {
    const res = await api.get('/notificaciones')
    const data = res.data || {}
    notifSummary.totalAlertas = Number(data.totalAlertas || 0)
    notifSummary.stockCriticoCount = Number(data.stockCriticoCount || 0)
    notifSummary.recetasPendientesCount = Number(data.recetasPendientesCount || 0)
    notifSummary.notificaciones = Array.isArray(data.notificaciones) ? data.notificaciones : []
  } catch {
    // non-blocking
  } finally {
    cargandoNotifs.value = false
  }
}

function toggleNotifications() {
  notifOpen.value = !notifOpen.value
  if (notifOpen.value) {
    cargarNotificaciones()
  }
}

function navegarNotificacion(n) {
  notifOpen.value = false
  if (userRole.value === 'FARMACEUTICO' && n?.tipo === 'STOCK_CRITICO') {
    router.push('/inventario')
    return
  }
  if (n?.rutaDestino) {
    router.push(n.rutaDestino)
  }
}

function handleKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    if (canSearchCitas.value && globalSearchInput.value) {
      e.preventDefault()
      globalSearchInput.value.focus()
    }
  } else if (e.key === 'Escape') {
    notifOpen.value = false
  }
}

function handleClickOutside(e) {
  if (notifOpen.value && notifContainerRef.value && !notifContainerRef.value.contains(e.target)) {
    notifOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  document.addEventListener('click', handleClickOutside)
  if (isAuthenticated.value) {
    cargarNotificaciones()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('click', handleClickOutside)
})

watch(isAuthenticated, (auth) => {
  if (auth) {
    cargarNotificaciones()
  } else {
    notifSummary.totalAlertas = 0
    notifSummary.stockCriticoCount = 0
    notifSummary.recetasPendientesCount = 0
    notifSummary.notificaciones = []
  }
})

const navGroups = computed(() => {
  const role = userRole.value
  const stockBadge = notifSummary.stockCriticoCount > 0
    ? `${notifSummary.stockCriticoCount} crítico`
    : null

  const groups = [
    {
      title: 'General',
      items: [
        {
          to: '/dashboard',
          icon: LayoutDashboard,
          label: 'Dashboard',
          title: 'Resumen general',
          roles: ['ADMINISTRADOR']
        },
        {
          to: '/agendas',
          icon: CalendarDays,
          label: 'Agenda médica',
          title: 'Agendas médicas',
          roles: ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR']
        },
        {
          to: '/gestion',
          icon: ClipboardList,
          label: isPaciente.value ? 'Mis citas' : 'Citas',
          title: isPaciente.value ? 'Mis citas' : 'Gestión de citas',
          roles: ['PACIENTE', 'MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR']
        },
        {
          to: '/agendar',
          icon: CalendarPlus,
          label: 'Agendar cita',
          title: 'Agendar cita',
          badgeText: 'Rápido',
          badgeClass: 'bg-sapphire-100 text-sapphire-700',
          roles: ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR']
        }
      ]
    },
    {
      title: 'Atención',
      items: [
        {
          to: '/historias',
          icon: Stethoscope,
          label: isPaciente.value ? 'Mi historia clínica' : 'Historias clínicas',
          title: isPaciente.value ? 'Mi historia clínica' : 'Historias clínicas',
          roles: ['MEDICO', 'ADMINISTRADOR', 'PACIENTE']
        }
      ]
    },
    {
      title: 'Operación',
      items: [
        {
          to: '/farmacia',
          icon: Pill,
          label: isPaciente.value ? 'Mis recetas' : (role === 'FARMACEUTICO' ? 'Dispensación' : 'Farmacia'),
          title: isPaciente.value ? 'Mis recetas' : (role === 'FARMACEUTICO' ? 'Dispensación de medicamentos' : 'Farmacia y stock'),
          badgeText: role === 'ADMINISTRADOR' ? stockBadge : null,
          badgeClass: 'bg-rose-100 text-rose-700',
          roles: ['FARMACEUTICO', 'ADMINISTRADOR', 'PACIENTE']
        },
        {
          to: '/inventario',
          icon: Package,
          label: 'Medicamentos e Inventario',
          title: 'Medicamentos e Inventario',
          badgeText: stockBadge,
          badgeClass: 'bg-rose-100 text-rose-700',
          roles: ['FARMACEUTICO']
        }
      ]
    },
    {
      title: 'Análisis',
      items: [
        {
          to: '/reportes',
          icon: BarChart3,
          label: 'Reportes',
          title: 'Reportes gerenciales',
          roles: ['ADMINISTRADOR']
        },
        {
          to: '/auditoria',
          icon: ShieldCheck,
          label: 'Auditoría',
          title: 'Auditoría del sistema',
          roles: ['ADMINISTRADOR']
        },
        {
          to: '/usuarios',
          icon: Users,
          label: 'Usuarios',
          title: 'Seguridad y usuarios',
          roles: ['ADMINISTRADOR']
        }
      ]
    }
  ]

  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role))
    }))
    .filter((group) => group.items.length > 0)
})

const currentRouteTitle = computed(() => {
  const path = route.path
  for (const group of navGroups.value) {
    const found = group.items.find((item) => item.to === path)
    if (found) return found.title || found.label
  }
  return 'Resumen general'
})

const rolLabel = computed(() => {
  switch (userRole.value) {
    case 'PACIENTE': return 'Paciente'
    case 'MEDICO': return 'Médico'
    case 'FARMACEUTICO': return 'Farmacéutico'
    case 'RECEPCIONISTA': return 'Recepcionista'
    case 'ADMINISTRADOR': return 'Administrador General'
    default: return userRole.value
  }
})

const rolShortLabel = computed(() => {
  switch (userRole.value) {
    case 'ADMINISTRADOR': return 'ADMIN'
    case 'RECEPCIONISTA': return 'RECEPCIÓN'
    case 'FARMACEUTICO': return 'FARMACIA'
    case 'MEDICO': return 'MÉDICO'
    case 'PACIENTE': return 'PACIENTE'
    default: return userRole.value
  }
})

const userInitials = computed(() => {
  const name = (currentUser.value?.nombreCompleto || '').trim()
  if (!name) return 'VN'
  const parts = name.split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'VN'
})

function logout() {
  mobileMenuOpen.value = false
  notifOpen.value = false
  clearSession()
  router.push('/login')
}
</script>
