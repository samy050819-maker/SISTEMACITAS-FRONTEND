<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Welcome Briefing & Header Actions -->
    <section class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-sapphire-700 uppercase bg-sapphire-50 border border-sapphire-200/70 px-3 py-1 rounded-full mb-2">
          <Calendar class="w-3.5 h-3.5 text-sapphire-600" aria-hidden="true" />
          <span>{{ fechaHoyTexto }}</span>
        </div>
        <h1 class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
          {{ saludo }}, {{ primerNombre }}
        </h1>
        <p class="text-sm text-slate-500 mt-1 max-w-2xl">
          Este es el pulso de la clínica hoy: agenda, consultas, recetas y alertas de inventario en un solo vistazo.
        </p>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center gap-3 shrink-0">
        <RouterLink
          to="/agendas"
          class="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-white border border-slate-200/90 text-slate-700 shadow-card hover:bg-slate-50 hover:border-slate-300 transition-all"
        >
          <CalendarDays class="w-4 h-4 text-slate-500" aria-hidden="true" />
          <span>Ver agendas</span>
        </RouterLink>
        <RouterLink
          to="/agendar"
          class="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-sapphire-700 via-sapphire-600 to-clinical-600 hover:from-sapphire-800 hover:to-clinical-700 text-white shadow-glow-sapphire transition-all active:scale-95"
        >
          <Plus class="w-4 h-4" :stroke-width="2.5" aria-hidden="true" />
          <span>Nueva cita</span>
        </RouterLink>
      </div>
    </section>

    <!-- Clinical Warning Banner -->
    <section
      v-if="!cargando && (medicamentosCriticos.length > 0 || recetasPendientes.length > 0)"
      class="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card"
    >
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
          <AlertTriangle class="w-4 h-4" aria-hidden="true" />
        </div>
        <p class="text-xs md:text-sm text-amber-900 font-medium">
          <strong class="font-bold text-amber-950">{{ medicamentosCriticos.length }} medicamentos</strong> en stock crítico y
          <strong class="font-bold text-amber-950">{{ recetasPendientes.length }} recetas</strong> por dispensar.
        </p>
      </div>
      <RouterLink
        to="/farmacia"
        class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 underline underline-offset-4 decoration-amber-400 shrink-0 self-end sm:self-auto"
      >
        <span>Revisar farmacia</span>
        <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
      </RouterLink>
    </section>

    <!-- Stat Cards Grid (4 Stitch KPIs) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <!-- KPI 1: Citas de Hoy -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Citas de hoy</span>
          <div class="w-9 h-9 rounded-xl bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
            <CalendarCheck2 class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span v-else class="font-heading text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {{ citasHoy.length }}
          </span>
          <span class="text-xs font-semibold text-sapphire-700 bg-sapphire-50 px-2 py-0.5 rounded-full border border-sapphire-200/60">
            En turno
          </span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span><strong class="text-slate-700">{{ conteoEstados.completadas }}</strong> completadas</span>
          <span>•</span>
          <span><strong class="text-slate-700">{{ conteoEstados.programadas }}</strong> programadas</span>
        </div>
      </div>

      <!-- KPI 2: Pacientes Activos -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Pacientes activos</span>
          <div class="w-9 h-9 rounded-xl bg-clinical-50 text-clinical-600 flex items-center justify-center">
            <Users class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span v-else class="font-heading text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {{ pacientes.length }}
          </span>
          <span class="text-xs font-semibold text-clinical-700 bg-clinical-50 px-2 py-0.5 rounded-full border border-clinical-200/60">
            Activos
          </span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          Registrados en el sistema hospitalario
        </div>
      </div>

      <!-- KPI 3: Recetas Pendientes -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Recetas pendientes</span>
          <div class="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Pill class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span v-else class="font-heading text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {{ recetasPendientes.length }}
          </span>
          <span
            class="text-xs font-medium px-2 py-0.5 rounded-full border"
            :class="recetasPendientes.length > 0
              ? 'text-amber-700 bg-amber-50 border-amber-200/60'
              : 'text-emerald-700 bg-emerald-50 border-emerald-200/60'"
          >
            {{ recetasPendientes.length > 0 ? 'Por dispensar' : 'Al día' }}
          </span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          Listas para dispensar en farmacia
        </div>
      </div>

      <!-- KPI 4: Stock Crítico -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Stock crítico</span>
          <div class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span
            v-else
            class="font-heading text-3xl font-extrabold tracking-tight tabular-nums"
            :class="medicamentosCriticos.length > 0 ? 'text-rose-600' : 'text-slate-900'"
          >
            {{ medicamentosCriticos.length }}
          </span>
          <span
            class="text-xs font-bold px-2 py-0.5 rounded-full"
            :class="medicamentosCriticos.length > 0
              ? 'text-rose-700 bg-rose-50'
              : 'text-emerald-700 bg-emerald-50'"
          >
            {{ medicamentosCriticos.length > 0 ? 'Acción requerida' : 'Estable' }}
          </span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>{{ medicos.length }} médicos disponibles</span>
          <span class="inline-block w-2 h-2 rounded-full bg-sapphire-600"></span>
        </div>
      </div>
    </section>

    <!-- Charts & Diagnostics Row -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Chart Left: Citas por Especialidad (7 cols, Gradient Progress Bars) -->
      <div class="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="font-heading text-base font-bold text-slate-900">Citas por especialidad</h2>
              <p class="text-xs text-slate-400 mt-0.5">Distribución de la demanda en el período actual</p>
            </div>
            <RouterLink
              to="/reportes"
              class="inline-flex items-center gap-1 text-xs font-bold text-sapphire-700 hover:text-sapphire-900 transition-colors shrink-0"
            >
              <span>Ver reportes</span>
              <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
            </RouterLink>
          </div>

          <div v-if="cargando" class="mt-6 space-y-4">
            <div v-for="n in 5" :key="n" class="h-8 rounded-xl bg-slate-100 animate-pulse"></div>
          </div>
          <EmptyState
            v-else-if="citasPorEspecialidad.length === 0"
            :icon="BarChart3"
            title="Sin citas registradas"
            description="Cuando existan citas en el sistema verás aquí la demanda por especialidad."
          />
          <div v-else class="mt-6 space-y-4">
            <div v-for="item in citasPorEspecialidad" :key="item.especialidad">
              <div class="flex justify-between items-center text-xs font-semibold mb-1.5">
                <span class="text-slate-700">{{ item.especialidad }}</span>
                <span class="text-sapphire-950 font-bold tabular-nums">{{ item.total }}</span>
              </div>
              <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-sapphire-700 via-sapphire-600 to-clinical-600 rounded-full transition-all duration-500"
                  :style="{ width: Math.max(8, Math.round((item.total / maxEspecialidad) * 100)) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- X-Axis Scale Labels -->
        <div
          v-if="!cargando && citasPorEspecialidad.length > 0"
          class="flex justify-between text-[11px] text-slate-400 font-mono mt-6 pt-3 border-t border-slate-100 tabular-nums"
        >
          <span v-for="tick in xAxisTicks" :key="tick">{{ tick }}</span>
        </div>
      </div>

      <!-- Chart Right: Estado de las Citas (5 cols, Donut + 3 Legend Pills) -->
      <div class="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-heading text-base font-bold text-slate-900">Estado de las citas</h2>
              <p class="text-xs text-slate-400 mt-0.5">Programadas, completadas y canceladas</p>
            </div>
          </div>

          <div v-if="cargando" class="h-56 my-6 rounded-xl bg-slate-100 animate-pulse"></div>
          <EmptyState
            v-else-if="citas.length === 0"
            :icon="PieChart"
            title="Sin datos"
            description="No hay citas registradas para mostrar el resumen de estados."
          />
          <div v-else class="relative flex items-center justify-center my-6 h-48">
            <canvas ref="donutCanvas" aria-label="Gráfico de estado de citas"></canvas>
            <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span class="font-heading text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums leading-none">
                {{ citas.length }}
              </span>
              <span class="text-xs font-medium text-slate-400 mt-1">citas totales</span>
            </div>
          </div>
        </div>

        <!-- Legend Pills -->
        <div class="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center tabular-nums">
          <div class="p-2 rounded-xl bg-slate-50">
            <div class="flex items-center justify-center gap-1.5 text-xs text-slate-500 mb-0.5">
              <span class="w-2.5 h-2.5 rounded-full bg-clinical-500 inline-block"></span>
              <span class="text-[11px] font-medium">Programadas</span>
            </div>
            <div class="text-sm font-bold text-slate-800">{{ conteoEstados.programadas }}</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50">
            <div class="flex items-center justify-center gap-1.5 text-xs text-slate-500 mb-0.5">
              <span class="w-2.5 h-2.5 rounded-full bg-sapphire-600 inline-block"></span>
              <span class="text-[11px] font-medium">Completadas</span>
            </div>
            <div class="text-sm font-bold text-slate-800">{{ conteoEstados.completadas }}</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50">
            <div class="flex items-center justify-center gap-1.5 text-xs text-slate-500 mb-0.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              <span class="text-[11px] font-medium">Canceladas</span>
            </div>
            <div class="text-sm font-bold text-slate-800">{{ conteoEstados.canceladas }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom Tables & Inventory Grid -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-4">
      <!-- Upcoming Appointments Table (8 cols) -->
      <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden flex flex-col">
        <div class="p-6 pb-4 flex items-center justify-between border-b border-slate-100">
          <div>
            <h2 class="font-heading text-base font-bold text-slate-900">Próximas citas</h2>
            <p class="text-xs text-slate-400 mt-0.5">Agenda de los siguientes días</p>
          </div>
          <RouterLink
            to="/gestion"
            class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            Ver todas
          </RouterLink>
        </div>

        <div class="overflow-x-auto flex-1">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100 font-semibold">
                <th class="py-3 px-6">Paciente</th>
                <th class="py-3 px-4">Médico</th>
                <th class="py-3 px-4">Fecha</th>
                <th class="py-3 px-4">Hora</th>
                <th class="py-3 px-6 text-right">Estado</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              <TableSkeleton v-if="cargando" :rows="5" :cols="5" />
              <tr v-else-if="proximasCitas.length === 0">
                <td colspan="5">
                  <EmptyState
                    :icon="CalendarDays"
                    title="Sin citas próximas"
                    description="No hay citas programadas o confirmadas pendientes."
                  />
                </td>
              </tr>
              <tr
                v-for="(cita, idx) in proximasCitas"
                :key="cita.idCita"
                class="hover:bg-slate-50/80 transition-colors"
              >
                <td class="py-3.5 px-6 font-bold text-slate-900">
                  <div class="flex items-center gap-2.5">
                    <div
                      :class="avatarColorClass(idx)"
                      class="w-7 h-7 rounded-lg font-bold flex items-center justify-center text-[10px] shrink-0"
                    >
                      {{ obtenerIniciales(cita.nombrePaciente) }}
                    </div>
                    <span class="truncate">{{ cita.nombrePaciente }}</span>
                  </div>
                </td>
                <td class="py-3.5 px-4">
                  <div class="text-slate-800 font-semibold">{{ cita.nombreMedico }}</div>
                  <div class="text-[11px] text-slate-400">{{ cita.especialidad }}</div>
                </td>
                <td class="py-3.5 px-4 text-slate-600 font-mono whitespace-nowrap tabular-nums">
                  {{ formatearFechaCorta(cita.fechaHoraInicio) }}
                </td>
                <td class="py-3.5 px-4 text-slate-600 font-mono whitespace-nowrap tabular-nums">
                  {{ formatearHora(cita.fechaHoraInicio) }}
                </td>
                <td class="py-3.5 px-6 text-right whitespace-nowrap">
                  <StatusBadge :code="cita.idEstado" :label="cita.estado" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Inventory Alerts Card (4 cols) -->
      <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 class="font-heading text-base font-bold text-slate-900">Alertas de inventario</h2>
              <p class="text-xs text-slate-400 mt-0.5">Medicamentos por debajo del mínimo</p>
            </div>
            <RouterLink
              to="/farmacia"
              class="p-1.5 rounded-lg text-slate-400 hover:text-sapphire-700 hover:bg-sapphire-50 transition-colors"
              title="Ir a farmacia"
              aria-label="Ir a farmacia"
            >
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </RouterLink>
          </div>

          <div v-if="cargando" class="mt-4 space-y-3">
            <div v-for="n in 4" :key="n" class="h-14 rounded-xl bg-slate-100 animate-pulse"></div>
          </div>

          <EmptyState
            v-else-if="medicamentosCriticos.length === 0"
            :icon="CheckCircle2"
            title="Inventario saludable"
            description="Todos los medicamentos están por encima del stock mínimo."
          />

          <div v-else class="mt-4 space-y-3">
            <div
              v-for="med in medicamentosCriticos.slice(0, 4)"
              :key="med.idMedicamento"
              class="p-3 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div class="min-w-0">
                <h3 class="text-xs font-bold text-slate-900 leading-snug truncate">{{ med.nombre }}</h3>
                <p class="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  Stock: <span class="font-bold text-rose-600">{{ med.stockDisponible }}</span> / Mín. {{ med.stockMinimo }}
                  <span v-if="med.presentacion"> • {{ med.presentacion }}</span>
                </p>
              </div>
              <span
                class="text-[10px] font-bold px-2 py-1 rounded-lg border shrink-0"
                :class="med.stockDisponible <= 0
                  ? 'bg-rose-100/80 text-rose-800 border-rose-200/60'
                  : 'bg-amber-100/80 text-amber-800 border-amber-200/50'"
              >
                {{ med.stockDisponible <= 0 ? 'Agotado' : 'Stock bajo' }}
              </span>
            </div>
          </div>
        </div>

        <RouterLink
          to="/farmacia"
          class="mt-4 w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center justify-center gap-1.5"
        >
          <span>Gestionar reposición de stock</span>
          <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import {
  Calendar,
  CalendarDays,
  CalendarCheck2,
  Plus,
  Users,
  Pill,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  PieChart,
  CheckCircle2
} from 'lucide-vue-next'
import api from '../services/api'
import { currentUser } from '../services/state'
import StatusBadge from '../components/StatusBadge.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

Chart.register(...registerables)

const cargando = ref(true)
const citas = ref([])
const pacientes = ref([])
const medicos = ref([])
const medicamentos = ref([])
const recetasPendientes = ref([])

const donutCanvas = ref(null)
let donutChart = null

const primerNombre = computed(() => {
  const nombre = (currentUser.value?.nombreCompleto || 'equipo MediCitas').trim()
  return nombre.split(/\s+/)[0] || 'equipo'
})

const saludo = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
})

const fechaHoyTexto = computed(() => {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})

const citasHoy = computed(() => {
  const hoy = new Date().toISOString().slice(0, 10)
  return citas.value.filter((c) => String(c.fechaHoraInicio || '').startsWith(hoy))
})

const conteoEstados = computed(() => {
  let programadas = 0
  let completadas = 0
  let canceladas = 0
  for (const c of citas.value) {
    const id = Number(c.idEstado)
    const est = String(c.estado || '').toUpperCase()
    if (id === 501 || id === 502 || est.includes('PROGRAM') || est.includes('CONFIRM')) {
      programadas++
    } else if (id === 503 || est.includes('ATEND') || est.includes('COMPLET')) {
      completadas++
    } else if (id === 504 || id === 505 || est.includes('CANCEL') || est.includes('NO ASIST')) {
      canceladas++
    }
  }
  return { programadas, completadas, canceladas }
})

const medicamentosCriticos = computed(() =>
  medicamentos.value
    .filter((m) => m.bajoStock || Number(m.stockDisponible) < Number(m.stockMinimo))
    .sort((a, b) => Number(a.stockDisponible) - Number(b.stockDisponible))
)

const citasPorEspecialidad = computed(() => {
  const map = new Map()
  for (const c of citas.value) {
    const esp = c.especialidad || 'General'
    map.set(esp, (map.get(esp) || 0) + 1)
  }
  return Array.from(map.entries())
    .map(([especialidad, total]) => ({ especialidad, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
})

const maxEspecialidad = computed(() => {
  if (citasPorEspecialidad.value.length === 0) return 1
  return Math.max(1, ...citasPorEspecialidad.value.map((e) => e.total))
})

const xAxisTicks = computed(() => {
  const maxVal = maxEspecialidad.value
  const step = Math.max(1, Math.ceil(maxVal / 5))
  const top = step * 5
  return [0, step, step * 2, step * 3, step * 4, top]
})

const proximasCitas = computed(() => {
  return citas.value
    .filter((c) => {
      const id = Number(c.idEstado)
      const est = String(c.estado || '').toUpperCase()
      return id === 501 || id === 502 || est.includes('PROGRAM') || est.includes('CONFIRM')
    })
    .slice(0, 6)
})

onMounted(async () => {
  await cargarDashboard()
})

onBeforeUnmount(() => {
  if (donutChart) donutChart.destroy()
})

async function cargarDashboard() {
  cargando.value = true
  try {
    const [resCitas, resPac, resMed, resMeds, resRec] = await Promise.allSettled([
      api.get('/citas'),
      api.get('/pacientes'),
      api.get('/medicos'),
      api.get('/farmacia/medicamentos'),
      api.get('/farmacia/recetas-pendientes')
    ])

    if (resCitas.status === 'fulfilled') citas.value = resCitas.value.data || []
    if (resPac.status === 'fulfilled') pacientes.value = resPac.value.data || []
    if (resMed.status === 'fulfilled') medicos.value = resMed.value.data || []
    if (resMeds.status === 'fulfilled') medicamentos.value = resMeds.value.data || []
    if (resRec.status === 'fulfilled') recetasPendientes.value = resRec.value.data || []
  } finally {
    cargando.value = false
    await nextTick()
    renderDonutChart()
  }
}

function renderDonutChart() {
  if (donutCanvas.value && citas.value.length > 0) {
    if (donutChart) donutChart.destroy()
    donutChart = new Chart(donutCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['Programadas', 'Completadas', 'Canceladas'],
        datasets: [
          {
            data: [
              conteoEstados.value.programadas,
              conteoEstados.value.completadas,
              conteoEstados.value.canceladas
            ],
            backgroundColor: ['#6366F1', '#2563EB', '#F43F5E'],
            borderWidth: 3,
            borderColor: '#FFFFFF',
            hoverOffset: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '74%',
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#0F172A', padding: 10 }
        }
      }
    })
  }
}

function obtenerIniciales(nombre) {
  const parts = String(nombre || '').trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'MC'
}

function avatarColorClass(idx) {
  const palette = [
    'bg-sapphire-100 text-sapphire-800',
    'bg-clinical-100 text-clinical-800',
    'bg-violet-100 text-violet-800'
  ]
  return palette[idx % palette.length]
}

function formatearFechaCorta(str) {
  if (!str) return '-'
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return str
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
}

function formatearHora(str) {
  if (!str) return '-'
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}
</script>
