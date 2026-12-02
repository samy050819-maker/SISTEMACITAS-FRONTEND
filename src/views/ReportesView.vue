<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
    <!-- TOP HEADER & CONTROLS SECTION (Stitch, sin botones de Exportar) -->
    <section class="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
      <div class="space-y-1.5">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-[11px] uppercase tracking-wider text-sapphire-700 font-bold">Analítica y Gestión Clínica</span>
          <span class="text-slate-300 text-xs">•</span>
          <span class="text-[11px] uppercase tracking-wider text-slate-500 font-medium">Indicadores de desempeño</span>
        </div>
        <h1 class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
          Reportes gerenciales
        </h1>
        <p class="text-sm text-slate-500 max-w-2xl">
          Monitoreo de efectividad de citas, tasas de inasistencia, cancelaciones y rendimiento comparativo por profesional de la salud.
        </p>
      </div>

      <!-- Filter Control Bar -->
      <div class="bg-white border border-slate-200/80 p-2.5 rounded-2xl shadow-card flex flex-wrap items-center gap-3">
        <!-- Quick Range Presets -->
        <div class="hidden sm:flex items-center bg-slate-100/80 p-1 rounded-xl">
          <button
            v-for="preset in RANGE_PRESETS"
            :key="preset.key"
            type="button"
            @click="aplicarPreset(preset)"
            :class="rangoActivo === preset.key
              ? 'bg-white text-sapphire-700 font-semibold shadow-xs'
              : 'text-slate-600 hover:text-slate-900'"
            class="px-3 py-1.5 rounded-lg text-xs transition-colors"
          >
            {{ preset.label }}
          </button>
        </div>

        <!-- Date Inputs -->
        <div class="flex items-center gap-2 bg-slate-50 border border-slate-200/70 px-3 py-1.5 rounded-xl">
          <div class="flex flex-col">
            <label for="rep-desde" class="text-[10px] font-bold uppercase text-slate-400">Desde</label>
            <input
              id="rep-desde"
              type="date"
              v-model="fechaInicio"
              max="2026-12-31"
              class="p-0 bg-transparent text-slate-900 font-semibold text-xs border-0 focus:ring-0 tabular-nums"
            />
          </div>
          <div class="h-6 w-px bg-slate-200 mx-1"></div>
          <div class="flex flex-col">
            <label for="rep-hasta" class="text-[10px] font-bold uppercase text-slate-400">Hasta</label>
            <input
              id="rep-hasta"
              type="date"
              v-model="fechaFin"
              max="2026-12-31"
              class="p-0 bg-transparent text-slate-900 font-semibold text-xs border-0 focus:ring-0 tabular-nums"
            />
          </div>
        </div>

        <!-- Apply Button -->
        <button
          type="button"
          @click="cargarReportes"
          :disabled="cargando"
          class="px-5 py-2.5 rounded-xl bg-sapphire-800 hover:bg-sapphire-700 text-white text-xs font-semibold transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
        >
          <SlidersHorizontal class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ cargando ? 'Cargando…' : 'Aplicar' }}</span>
        </button>
      </div>
    </section>

    <AlertBanner
      :visible="alert.visible"
      :type="alert.type"
      :title="alert.title"
      :message="alert.message"
      :oracle-code="alert.oracleCode"
      @close="alert.visible = false"
    />

    <!-- BENTO KPIS ROW (Stitch 4 Cards with progress bars) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <!-- KPI 1: Total Citas -->
      <div class="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-card flex flex-col justify-between hover:shadow-elevated transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Citas</span>
          <div class="w-10 h-10 rounded-xl bg-sapphire-50 flex items-center justify-center text-sapphire-700">
            <Calendar class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">{{ kpis.totalCitas }}</span>
            <span class="text-xs text-sapphire-700 font-semibold">100%</span>
          </div>
          <p class="text-xs text-slate-400 mt-1">En el período seleccionado</p>
        </div>
        <div class="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
          <div class="bg-sapphire-700 h-full rounded-full" style="width: 100%;"></div>
        </div>
      </div>

      <!-- KPI 2: Atendidas -->
      <div class="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-card flex flex-col justify-between hover:shadow-elevated transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Atendidas</span>
          <div class="w-10 h-10 rounded-xl bg-clinical-50 flex items-center justify-center text-clinical-600">
            <CheckCircle2 class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl font-extrabold text-clinical-600 tabular-nums">{{ kpis.atendidas }}</span>
            <span class="text-xs bg-clinical-50 text-clinical-700 px-2 py-0.5 rounded-md font-semibold tabular-nums">
              {{ efectividadGlobal }}%
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-1">Tasa de efectividad clínica</p>
        </div>
        <div class="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
          <div class="bg-clinical-600 h-full rounded-full transition-all duration-500" :style="{ width: efectividadGlobal + '%' }"></div>
        </div>
      </div>

      <!-- KPI 3: Canceladas -->
      <div class="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-card flex flex-col justify-between hover:shadow-elevated transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Canceladas</span>
          <div class="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
            <XCircle class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl font-extrabold text-rose-600 tabular-nums">{{ kpis.canceladas }}</span>
            <span class="text-xs bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md font-semibold tabular-nums">
              {{ kpis.porcentajeCancelacionGlobal }}%
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-1">Tasa global de cancelación</p>
        </div>
        <div class="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
          <div class="bg-rose-600 h-full rounded-full transition-all duration-500" :style="{ width: kpis.porcentajeCancelacionGlobal + '%' }"></div>
        </div>
      </div>

      <!-- KPI 4: Pendientes -->
      <div class="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-card flex flex-col justify-between hover:shadow-elevated transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Pendientes</span>
          <div class="w-10 h-10 rounded-xl bg-sapphire-100/70 flex items-center justify-center text-sapphire-800">
            <Clock class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-4">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl font-extrabold text-sapphire-800 tabular-nums">{{ kpis.pendientes }}</span>
            <span class="text-xs bg-sapphire-50 text-sapphire-700 px-2 py-0.5 rounded-md font-semibold tabular-nums">
              {{ porcentajePendientes }}%
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-1">Programadas y confirmadas</p>
        </div>
        <div class="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
          <div class="bg-sapphire-600 h-full rounded-full transition-all duration-500" :style="{ width: porcentajePendientes + '%' }"></div>
        </div>
      </div>
    </section>

    <!-- COMPARATIVE CHART SECTION -->
    <section class="bg-white border border-slate-200/80 p-6 lg:p-8 rounded-2xl shadow-card space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3 flex-wrap">
            <h2 class="font-heading text-lg text-slate-900 font-bold tracking-tight">Comparativa de citas por médico</h2>
            <span class="px-2.5 py-1 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-xs font-semibold flex items-center gap-1.5 tabular-nums">
              <BarChart3 class="w-3.5 h-3.5" aria-hidden="true" />
              {{ medicosReporte.length }} profesionales activos
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">
            Distribución de citas atendidas, canceladas y pendientes por profesional médico.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-clinical-600"></span>
            <span class="text-slate-700">Atendidas</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-rose-600"></span>
            <span class="text-slate-700">Canceladas</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-sapphire-700"></span>
            <span class="text-slate-700">Programadas / Confirmadas</span>
          </div>
        </div>
      </div>

      <div v-if="cargando" class="h-80 w-full rounded-xl bg-slate-100 animate-pulse"></div>
      <EmptyState
        v-else-if="medicosReporte.length === 0"
        :icon="BarChart3"
        title="Sin datos para graficar"
        description="Ajusta el rango de fechas para visualizar el comportamiento de citas."
      />
      <div v-else class="relative h-80 w-full">
        <canvas ref="chartCanvas" aria-label="Gráfico comparativo de citas por médico"></canvas>
      </div>
    </section>

    <!-- MEDICAL ACTIVITY TABLE SECTION (Sin botón Exportar) -->
    <section class="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden space-y-4 p-6 lg:p-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <h2 class="font-heading text-lg text-slate-900 font-bold">Detalle de actividad médica</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 text-xs font-semibold tabular-nums">
              {{ medicosFiltrados.length }} médicos
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">
            Desglose consolidado por profesional en el rango de fechas consultado
          </p>
        </div>

        <div class="relative w-full sm:w-64">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            v-model="busquedaMedico"
            type="text"
            aria-label="Filtrar por médico"
            placeholder="Filtrar por médico..."
            class="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-800 text-xs focus:bg-white focus:ring-2 focus:ring-sapphire-600/20 focus:border-sapphire-600 focus:outline-none placeholder-slate-400"
          />
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider">
              <th class="py-3.5 px-4 font-bold rounded-l-xl">ID</th>
              <th class="py-3.5 px-4 font-bold">Médico</th>
              <th class="py-3.5 px-3 text-center font-bold">Total</th>
              <th class="py-3.5 px-3 text-center font-bold">Programadas</th>
              <th class="py-3.5 px-3 text-center font-bold">Confirmadas</th>
              <th class="py-3.5 px-3 text-center font-bold text-clinical-600">Atendidas</th>
              <th class="py-3.5 px-3 text-center font-bold text-rose-600">Canceladas</th>
              <th class="py-3.5 px-3 text-center font-bold">No Asistió</th>
              <th class="py-3.5 px-4 text-center font-bold rounded-r-xl">% Cancelación</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm tabular-nums">
            <TableSkeleton v-if="cargando" :rows="6" :cols="9" />

            <tr v-else-if="medicosFiltrados.length === 0">
              <td colspan="9">
                <EmptyState
                  :icon="Calendar"
                  title="Sin actividad registrada"
                  description="No hay citas reportadas para los filtros seleccionados."
                />
              </td>
            </tr>

            <tr
              v-for="med in medicosPaginados"
              :key="med.idMedico"
              class="hover:bg-slate-50/80 transition-colors"
            >
              <td class="py-4 px-4 font-mono font-semibold text-slate-400 text-xs">#{{ med.idMedico }}</td>
              <td class="py-4 px-4 font-semibold text-slate-900">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-sapphire-100 flex items-center justify-center font-bold text-xs text-sapphire-700 shrink-0">
                    {{ obtenerIniciales(med.nombreMedico) }}
                  </div>
                  <span>{{ med.nombreMedico }}</span>
                </div>
              </td>
              <td class="py-4 px-3 text-center font-bold text-slate-900">{{ med.totalCitas }}</td>
              <td class="py-4 px-3 text-center text-slate-600 font-medium">{{ med.programadas }}</td>
              <td class="py-4 px-3 text-center text-slate-600 font-medium">{{ med.confirmadas }}</td>
              <td class="py-4 px-3 text-center font-bold text-clinical-600">{{ med.atendidas }}</td>
              <td class="py-4 px-3 text-center font-bold text-rose-600">{{ med.canceladas }}</td>
              <td class="py-4 px-3 text-center text-slate-500 font-medium">{{ med.noAsistio }}</td>
              <td class="py-4 px-4 text-center">
                <span
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold text-xs"
                  :class="med.porcentajeCancelacion > 25
                    ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                    : 'bg-clinical-50 text-clinical-700 border border-clinical-200/70'"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="med.porcentajeCancelacion > 25 ? 'bg-rose-600' : 'bg-clinical-600'"
                  ></span>
                  {{ Number(med.porcentajeCancelacion).toFixed(1) }}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Table Pagination Footer -->
      <div class="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
        <span>
          Mostrando <strong class="text-slate-900">{{ rangoInicio }} - {{ rangoFin }}</strong> de
          <strong class="text-slate-900">{{ medicosFiltrados.length }}</strong> profesionales registrados
        </span>
        <div v-if="totalPaginas > 1" class="flex items-center gap-1.5">
          <button
            type="button"
            @click="paginaActual = Math.max(1, paginaActual - 1)"
            :disabled="paginaActual === 1"
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40"
          >
            Anterior
          </button>
          <span class="px-3 py-1.5 rounded-lg bg-sapphire-700 text-white font-bold">
            {{ paginaActual }} / {{ totalPaginas }}
          </span>
          <button
            type="button"
            @click="paginaActual = Math.min(totalPaginas, paginaActual + 1)"
            :disabled="paginaActual === totalPaginas"
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  SlidersHorizontal,
  Search
} from 'lucide-vue-next'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

Chart.register(...registerables)

const RANGE_PRESETS = [
  { key: 'mes', label: 'Mes actual', inicio: '2026-11-01', fin: '2026-12-01' },
  { key: 'trimestre', label: 'Trimestre', inicio: '2026-09-14', fin: '2026-12-01' },
  { key: 'anio', label: 'Año 2026', inicio: '2026-01-01', fin: '2026-12-31' }
]

const rangoActivo = ref('trimestre')
const fechaInicio = ref('2026-09-14')
const fechaFin = ref('2026-12-01')

const medicosReporte = ref([])
const busquedaMedico = ref('')
const paginaActual = ref(1)
const tamanoPagina = 8
const cargando = ref(false)
const chartCanvas = ref(null)
let chartInstance = null

watch(busquedaMedico, () => {
  paginaActual.value = 1
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

function aplicarPreset(preset) {
  rangoActivo.value = preset.key
  fechaInicio.value = preset.inicio
  fechaFin.value = preset.fin
  cargarReportes()
}

const kpis = computed(() => {
  const totalCitas = medicosReporte.value.reduce((acc, m) => acc + (m.totalCitas || 0), 0)
  const atendidas = medicosReporte.value.reduce((acc, m) => acc + (m.atendidas || 0), 0)
  const canceladas = medicosReporte.value.reduce((acc, m) => acc + (m.canceladas || 0), 0)
  const pendientes = medicosReporte.value.reduce((acc, m) => acc + (m.programadas || 0) + (m.confirmadas || 0), 0)
  const porcentajeCancelacionGlobal = totalCitas > 0 ? ((canceladas / totalCitas) * 100).toFixed(1) : '0.0'

  return { totalCitas, atendidas, canceladas, pendientes, porcentajeCancelacionGlobal }
})

const efectividadGlobal = computed(() => {
  if (!kpis.value.totalCitas) return '0.0'
  return ((kpis.value.atendidas / kpis.value.totalCitas) * 100).toFixed(1)
})

const porcentajePendientes = computed(() => {
  if (!kpis.value.totalCitas) return '0.0'
  return ((kpis.value.pendientes / kpis.value.totalCitas) * 100).toFixed(1)
})

const medicosFiltrados = computed(() => {
  if (!busquedaMedico.value) return medicosReporte.value
  const q = busquedaMedico.value.toLowerCase()
  return medicosReporte.value.filter(
    (m) => (m.nombreMedico && m.nombreMedico.toLowerCase().includes(q)) || String(m.idMedico).includes(q)
  )
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(medicosFiltrados.value.length / tamanoPagina)))
const medicosPaginados = computed(() => {
  const ini = (paginaActual.value - 1) * tamanoPagina
  return medicosFiltrados.value.slice(ini, ini + tamanoPagina)
})
const rangoInicio = computed(() => (medicosFiltrados.value.length === 0 ? 0 : (paginaActual.value - 1) * tamanoPagina + 1))
const rangoFin = computed(() => Math.min(paginaActual.value * tamanoPagina, medicosFiltrados.value.length))

onMounted(async () => {
  await cargarReportes()
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})

async function cargarReportes() {
  cargando.value = true
  alert.visible = false
  paginaActual.value = 1

  try {
    const res = await api.get('/reportes/medicos', {
      params: {
        fechaInicio: fechaInicio.value,
        fechaFin: fechaFin.value
      }
    })
    medicosReporte.value = res.data || []
  } catch (err) {
    handleError(err, 'Error al obtener reporte gerencial')
  } finally {
    cargando.value = false
    await nextTick()
    if (medicosReporte.value.length > 0) {
      renderChart()
    }
  }
}

function renderChart() {
  if (!chartCanvas.value) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const labels = medicosReporte.value.map((m) => {
    const parts = (m.nombreMedico || '').split(' ')
    return parts.slice(0, 2).join(' ')
  })
  const dataAtendidas = medicosReporte.value.map((m) => m.atendidas)
  const dataCanceladas = medicosReporte.value.map((m) => m.canceladas)
  const dataPendientes = medicosReporte.value.map((m) => (m.programadas || 0) + (m.confirmadas || 0))

  chartInstance = new Chart(chartCanvas.value, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Atendidas',
          data: dataAtendidas,
          backgroundColor: '#4F46E5',
          borderRadius: 6
        },
        {
          label: 'Canceladas',
          data: dataCanceladas,
          backgroundColor: '#E11D48',
          borderRadius: 6
        },
        {
          label: 'Programadas / Confirmadas',
          data: dataPendientes,
          backgroundColor: '#1E40AF',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          padding: 10,
          boxPadding: 5,
          backgroundColor: '#0F172A'
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Inter', size: 11 }, color: '#475569' }
        },
        y: {
          beginAtZero: true,
          ticks: { font: { family: 'Inter', size: 11 }, color: '#475569' },
          grid: { color: '#F1F5F9' }
        }
      }
    }
  })
}

function obtenerIniciales(nombre) {
  const parts = String(nombre || '').trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'MD'
}

function handleError(err, defaultTitle) {
  if (err.response?.data) {
    const { codigoOracle, mensaje } = err.response.data
    alert.title = defaultTitle
    alert.message = mensaje || 'No se pudo generar el reporte gerencial.'
    alert.oracleCode = codigoOracle
  } else {
    alert.title = defaultTitle
    alert.message = err.message
    alert.oracleCode = null
  }
  alert.type = 'error'
  alert.visible = true
}
</script>
