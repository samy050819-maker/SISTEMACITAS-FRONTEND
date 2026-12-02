<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5">
    <!-- Top Context Header (Stitch, sin botón Exportar) -->
    <section class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1.5">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clinical-container text-sapphire-800 text-[11px] font-semibold tracking-wider uppercase">
            <span class="w-1.5 h-1.5 rounded-full bg-clinical-600 animate-pulse"></span>
            SEGURIDAD Y CUMPLIMIENTO • Trazabilidad PL/SQL Triggers
          </span>
        </div>
        <h1 class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
          Auditoría del Sistema
        </h1>
        <p class="text-sm text-slate-500 max-w-3xl mt-1">
          Registro inmutable de transacciones, altas de personal, modificaciones de citas y eventos de seguridad generados por triggers de base de datos.
        </p>
      </div>

      <!-- Action Toolbar Pill Group -->
      <div class="flex items-center flex-wrap gap-2.5 shrink-0">
        <div class="flex items-center gap-2 px-3 py-2 rounded-xl bg-clinical-container-low text-slate-900 text-xs font-semibold shadow-card tabular-nums">
          <History class="w-4 h-4 text-sapphire-700" aria-hidden="true" />
          <span class="font-bold text-sapphire-700">{{ logsFiltrados.length }}</span>
          <span class="text-slate-600 font-normal">eventos registrados</span>
        </div>

        <button
          type="button"
          @click="mostrarFiltrosAvanzados = !mostrarFiltrosAvanzados"
          :class="mostrarFiltrosAvanzados ? 'bg-sapphire-50 text-sapphire-700 border-sapphire-200' : 'bg-white text-slate-800 border-slate-200/80 hover:bg-slate-50'"
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold shadow-card transition-all"
        >
          <SlidersHorizontal class="w-4 h-4" aria-hidden="true" />
          <span>Fechas</span>
        </button>

        <button
          type="button"
          @click="cargarAuditoria"
          :disabled="cargando"
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-slate-800 hover:bg-slate-50 text-xs font-semibold shadow-card transition-all"
        >
          <RefreshCw class="w-4 h-4 text-clinical-600" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          <span>Actualizar</span>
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

    <!-- Bento Stats Mini-Cards (Stitch 4 Cards) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-4 rounded-xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Eventos en Bitácora</p>
          <p class="font-heading text-xl text-slate-900 font-bold mt-0.5 tabular-nums">{{ logs.length }} registros</p>
          <span class="text-[11px] text-sapphire-700 flex items-center gap-1 mt-1 font-medium">
            <span class="w-1.5 h-1.5 rounded-full bg-sapphire-700"></span> LOG_AUDITORIA synced
          </span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-sapphire-50 flex items-center justify-center text-sapphire-700">
          <Database class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div class="p-4 rounded-xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Eventos Destructivos</p>
          <p class="font-heading text-xl text-rose-600 font-bold mt-0.5 tabular-nums">{{ stats.deletes }} DELETE</p>
          <span class="text-[11px] text-slate-500 mt-1 block truncate max-w-[160px]">
            {{ stats.ultimoDelete || 'Sin eliminaciones recientes' }}
          </span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
          <Trash2 class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div class="p-4 rounded-xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Altas y Registros</p>
          <p class="font-heading text-xl text-clinical-600 font-bold mt-0.5 tabular-nums">{{ stats.altas }} Usuarios</p>
          <span class="text-[11px] text-slate-500 mt-1 block">Registro web y staff</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-clinical-50 flex items-center justify-center text-clinical-600">
          <UserPlus class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div class="p-4 rounded-xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Alertas de Farmacia</p>
          <p class="font-heading text-xl text-amber-700 font-bold mt-0.5 tabular-nums">{{ stats.alertasStock }} Alertas</p>
          <span class="text-[11px] text-slate-500 mt-1 block">Stock mín. monitoreado</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
          <Pill class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
    </section>

    <!-- Search & Filter Controls Matrix (Stitch) -->
    <section class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col gap-3.5">
      <div class="relative w-full">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          v-model="busqueda"
          type="text"
          aria-label="Buscar en auditoría"
          placeholder="Buscar por usuario, acción, tabla o detalle de transacción..."
          class="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-900 placeholder:text-slate-400 text-xs transition-all focus:bg-white focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 focus:outline-none"
        />
      </div>

      <!-- Quick Pill Selectors -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="filtros.tablaAfectada"
            @change="cargarAuditoria"
            aria-label="Filtrar por tabla"
            class="pl-3 pr-8 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-800 text-xs font-medium cursor-pointer focus:border-sapphire-600 focus:outline-none"
          >
            <option value="">Tabla: Todas las tablas</option>
            <option value="TBL_PACIENTES">TBL_PACIENTES</option>
            <option value="TBL_USUARIOS">TBL_USUARIOS</option>
            <option value="TBL_HISTORIAS_CLINICAS">TBL_HISTORIAS_CLINICAS</option>
            <option value="TBL_STOCK_FARMACIA">TBL_STOCK_FARMACIA</option>
            <option value="TBL_AGENDAS_MEDICOS">TBL_AGENDAS_MEDICOS</option>
            <option value="TBL_CITAS">TBL_CITAS</option>
          </select>

          <select
            v-model="filtros.accion"
            @change="cargarAuditoria"
            aria-label="Filtrar por acción"
            class="pl-3 pr-8 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-800 text-xs font-medium cursor-pointer focus:border-sapphire-600 focus:outline-none"
          >
            <option value="">Acción: Todas las acciones</option>
            <option value="REGISTRO PACIENTE">REGISTRO PACIENTE</option>
            <option value="ALTA STAFF">ALTA STAFF</option>
            <option value="CAMBIO ESTADO USUARIO">CAMBIO ESTADO USUARIO</option>
            <option value="DELETE">DELETE</option>
            <option value="ALERTA STOCK">ALERTA STOCK</option>
            <option value="REABASTECIMIENTO">REABASTECIMIENTO</option>
            <option value="CANCELACION MASIVA">CANCELACION MASIVA</option>
            <option value="UPDATE">UPDATE</option>
          </select>

          <select
            v-model="filtroUsuarioLocal"
            aria-label="Filtrar por usuario Oracle"
            class="pl-3 pr-8 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-800 text-xs font-medium cursor-pointer focus:border-sapphire-600 focus:outline-none"
          >
            <option value="">Usuario: Todos</option>
            <option v-for="u in usuariosOracleUnicos" :key="u" :value="u">{{ u }}</option>
          </select>
        </div>

        <div class="flex items-center gap-2">
          <button
            v-if="hayFiltrosActivos || busqueda || filtroUsuarioLocal"
            type="button"
            @click="limpiarFiltros"
            class="px-2.5 py-1 rounded-md text-sapphire-700 text-xs font-semibold hover:bg-sapphire-50 transition-colors"
          >
            Restablecer
          </button>
        </div>
      </div>

      <!-- Optional Date Range Controls -->
      <div v-if="mostrarFiltrosAvanzados" class="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label for="aud-desde" class="label-clinical">Desde</label>
          <input id="aud-desde" v-model="filtros.fechaInicio" type="date" max="2026-12-31" class="input-clinical py-2 tabular-nums" />
        </div>
        <div>
          <label for="aud-hasta" class="label-clinical">Hasta</label>
          <input id="aud-hasta" v-model="filtros.fechaFin" type="date" max="2026-12-31" class="input-clinical py-2 tabular-nums" />
        </div>
        <div>
          <button type="button" @click="cargarAuditoria" :disabled="cargando" class="btn-primary py-2 w-full text-xs">
            <Filter class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Aplicar rango de fechas</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Master Log Table Bento Container -->
    <section class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden flex flex-col">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/90 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200/80">
              <th class="py-3.5 px-4">
                <button type="button" @click="ordenarPor('fechaHora')" class="inline-flex items-center gap-1 hover:text-slate-900">
                  <span>Fecha y hora</span>
                  <ArrowUpDown class="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4">
                <button type="button" @click="ordenarPor('usuarioOracle')" class="inline-flex items-center gap-1 hover:text-slate-900">
                  <span>Usuario</span>
                  <ArrowUpDown class="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4">
                <button type="button" @click="ordenarPor('accion')" class="inline-flex items-center gap-1 hover:text-slate-900">
                  <span>Acción</span>
                  <ArrowUpDown class="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4">
                <button type="button" @click="ordenarPor('tablaAfectada')" class="inline-flex items-center gap-1 hover:text-slate-900">
                  <span>Tabla</span>
                  <ArrowUpDown class="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[300px]">Detalles del evento</th>
              <th class="py-3.5 px-4 text-right">Auditoría</th>
            </tr>
          </thead>

          <tbody class="text-xs text-slate-800 divide-y divide-slate-100">
            <TableSkeleton v-if="cargando" :rows="8" :cols="6" />

            <tr v-else-if="logsPaginados.length === 0">
              <td colspan="6">
                <EmptyState
                  :icon="ShieldCheck"
                  title="Sin eventos de auditoría"
                  description="No se encontraron registros que coincidan con la búsqueda o filtros aplicados."
                />
              </td>
            </tr>

            <tr
              v-for="log in logsPaginados"
              :key="log.idLog"
              :class="esDelete(log.accion) ? 'bg-rose-50/40 hover:bg-rose-50/70' : 'hover:bg-slate-50/80'"
              class="transition-colors group"
            >
              <td
                class="py-3 px-4 whitespace-nowrap font-medium tabular-nums"
                :class="esDelete(log.accion) ? 'text-rose-700' : 'text-slate-500'"
              >
                {{ formatearFecha(log.fechaHora) }}
              </td>

              <td class="py-3 px-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <span
                    class="w-6 h-6 rounded-md flex items-center justify-center font-bold text-[10px] shrink-0"
                    :class="esDelete(log.accion)
                      ? 'bg-rose-100 text-rose-700'
                      : (log.usuarioOracle === 'SISTEMACITASMEDICAS' ? 'bg-clinical-100 text-sapphire-700' : 'bg-sapphire-100 text-sapphire-800')"
                  >
                    {{ iniciales(log.usuarioOracle) }}
                  </span>
                  <span class="font-medium text-slate-900" translate="no">
                    {{ log.usuarioOracle || 'SYSTEM' }}
                  </span>
                </div>
              </td>

              <td class="py-3 px-4 whitespace-nowrap">
                <span
                  :class="accionBadge(log.accion)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                >
                  <span v-if="esDelete(log.accion)" class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                  <span>{{ log.accion }}</span>
                </span>
              </td>

              <td
                class="py-3 px-4 whitespace-nowrap font-mono text-[11px]"
                :class="esDelete(log.accion) ? 'text-rose-700 font-semibold' : 'text-slate-500'"
                translate="no"
              >
                {{ log.tablaAfectada }}
              </td>

              <td class="py-3 px-4 font-mono text-[11px] text-slate-600 max-w-md truncate" :title="log.detalles">
                {{ log.detalles }}
              </td>

              <td class="py-3 px-4 text-right whitespace-nowrap">
                <button
                  v-if="esDelete(log.accion)"
                  type="button"
                  @click="logSeleccionado = log"
                  class="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-semibold hover:bg-rose-600 hover:text-white transition-colors"
                >
                  Auditar trigger
                </button>
                <button
                  v-else
                  type="button"
                  @click="logSeleccionado = log"
                  class="p-1.5 rounded-lg text-slate-400 hover:text-sapphire-700 hover:bg-sapphire-50 transition-colors"
                  title="Ver snapshot PL/SQL"
                  aria-label="Ver snapshot PL/SQL"
                >
                  <FileSearch class="w-4 h-4" aria-hidden="true" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Table Interactive Pagination Footer -->
      <div
        v-if="logsFiltrados.length > 0"
        class="px-6 py-4 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 tabular-nums"
      >
        <span>
          Mostrando <span class="font-semibold text-slate-900">{{ rangoInicio }}-{{ rangoFin }}</span> de
          <span class="font-semibold text-slate-900">{{ logsFiltrados.length }}</span> registros
        </span>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="paginaActual--"
            :disabled="paginaActual <= 1"
            class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            Anterior
          </button>
          <span class="px-3 py-1.5 rounded-lg bg-sapphire-700 text-white font-bold">
            {{ paginaActual }} / {{ totalPaginas }}
          </span>
          <button
            type="button"
            @click="paginaActual++"
            :disabled="paginaActual >= totalPaginas"
            class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>

    <!-- Bottom Forensic Note Callout -->
    <div class="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-clinical-container-low border border-clinical-200/70 text-slate-600 text-xs">
      <Terminal class="w-4 h-4 text-sapphire-700 shrink-0" aria-hidden="true" />
      <span>
        En modo Oracle esta información proviene de la tabla
        <code class="font-mono text-sapphire-700 font-semibold">LOG_AUDITORIA</code>
        generada por los triggers automáticos del proyecto PL/SQL (<code class="font-mono">TRG_AUDIT_*</code> y <code class="font-mono">TRG_ALERTA_STOCK</code>).
      </span>
    </div>

    <!-- Snapshot Modal -->
    <Teleport to="body">
      <div
        v-if="logSeleccionado"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        @keydown.esc="logSeleccionado = null"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-lg w-full overflow-hidden border border-slate-200">
          <div class="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-sapphire-700">Snapshot de Evento PL/SQL</span>
              <h3 class="font-heading font-bold text-base text-slate-900">Registro #{{ logSeleccionado.idLog }}</h3>
            </div>
            <button
              type="button"
              @click="logSeleccionado = null"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-6 space-y-3 text-xs">
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Fecha y hora</span>
              <span class="font-mono font-semibold text-slate-900">{{ formatearFecha(logSeleccionado.fechaHora) }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Usuario / Contexto</span>
              <span class="font-mono font-semibold text-sapphire-700">{{ logSeleccionado.usuarioOracle || 'SYSTEM' }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Acción</span>
              <span class="font-bold text-slate-900">{{ logSeleccionado.accion }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Tabla afectada</span>
              <span class="font-mono text-slate-800">{{ logSeleccionado.tablaAfectada }}</span>
            </div>
            <div class="pt-2 border-t border-slate-100">
              <span class="block text-slate-500 mb-1.5 font-semibold">Detalle completo de la transacción:</span>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                {{ logSeleccionado.detalles }}
              </div>
            </div>
          </div>
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button type="button" @click="logSeleccionado = null" class="btn-secondary py-2">Cerrar</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import {
  ShieldCheck,
  RefreshCw,
  Filter,
  X,
  Search,
  History,
  SlidersHorizontal,
  ArrowUpDown,
  Database,
  Trash2,
  UserPlus,
  Pill,
  FileSearch,
  Terminal
} from 'lucide-vue-next'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

const logs = ref([])
const cargando = ref(false)
const busqueda = ref('')
const filtroUsuarioLocal = ref('')
const mostrarFiltrosAvanzados = ref(false)
const logSeleccionado = ref(null)

const paginaActual = ref(1)
const porPagina = 12
const sortKey = ref('fechaHora')
const sortAsc = ref(false)

const filtros = reactive({
  accion: '',
  tablaAfectada: '',
  fechaInicio: '',
  fechaFin: ''
})

const alert = reactive({
  visible: false,
  type: 'error',
  title: '',
  message: '',
  oracleCode: null
})

const hayFiltrosActivos = computed(() =>
  Boolean(filtros.accion || filtros.tablaAfectada || filtros.fechaInicio || filtros.fechaFin)
)

const usuariosOracleUnicos = computed(() => {
  return Array.from(new Set(logs.value.map((l) => l.usuarioOracle).filter(Boolean))).sort()
})

const stats = computed(() => {
  let deletes = 0
  let ultimoDelete = ''
  let altas = 0
  let alertasStock = 0
  for (const l of logs.value) {
    const acc = String(l.accion || '').toUpperCase()
    if (acc === 'DELETE') {
      deletes++
      if (!ultimoDelete) ultimoDelete = (l.detalles || '').slice(0, 28)
    } else if (acc.includes('REGISTRO') || acc.includes('ALTA')) {
      altas++
    } else if (acc.includes('ALERTA STOCK')) {
      alertasStock++
    }
  }
  return { deletes, ultimoDelete, altas, alertasStock }
})

const logsFiltrados = computed(() => {
  const q = busqueda.value.trim().toLowerCase()
  let lista = logs.value
  if (filtroUsuarioLocal.value) {
    lista = lista.filter((l) => l.usuarioOracle === filtroUsuarioLocal.value)
  }
  if (q) {
    lista = lista.filter((l) =>
      String(l.usuarioOracle || '').toLowerCase().includes(q) ||
      String(l.accion || '').toLowerCase().includes(q) ||
      String(l.tablaAfectada || '').toLowerCase().includes(q) ||
      String(l.detalles || '').toLowerCase().includes(q)
    )
  }

  return [...lista].sort((a, b) => {
    const valA = String(a[sortKey.value] || '')
    const valB = String(b[sortKey.value] || '')
    const cmp = valA.localeCompare(valB)
    return sortAsc.value ? cmp : -cmp
  })
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(logsFiltrados.value.length / porPagina)))
const rangoInicio = computed(() => (paginaActual.value - 1) * porPagina + 1)
const rangoFin = computed(() => Math.min(paginaActual.value * porPagina, logsFiltrados.value.length))

const logsPaginados = computed(() => {
  const start = (paginaActual.value - 1) * porPagina
  return logsFiltrados.value.slice(start, start + porPagina)
})

watch([busqueda, filtroUsuarioLocal, logs], () => {
  paginaActual.value = 1
})

onMounted(cargarAuditoria)

function ordenarPor(key) {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    sortAsc.value = true
  }
}

async function cargarAuditoria() {
  cargando.value = true
  try {
    const params = {}
    if (filtros.accion) params.accion = filtros.accion
    if (filtros.tablaAfectada) params.tablaAfectada = filtros.tablaAfectada
    if (filtros.fechaInicio) params.fechaInicio = filtros.fechaInicio
    if (filtros.fechaFin) params.fechaFin = filtros.fechaFin
    const res = await api.get('/auditoria', { params })
    logs.value = res.data || []
  } catch (err) {
    alert.title = 'Error al consultar auditoría'
    alert.message = err.response?.data?.mensaje || err.message
    alert.oracleCode = err.response?.data?.codigoOracle || null
    alert.visible = true
  } finally {
    cargando.value = false
  }
}

function limpiarFiltros() {
  filtros.accion = ''
  filtros.tablaAfectada = ''
  filtros.fechaInicio = ''
  filtros.fechaFin = ''
  filtroUsuarioLocal.value = ''
  busqueda.value = ''
  cargarAuditoria()
}

function esDelete(accion) {
  return String(accion || '').toUpperCase() === 'DELETE'
}

function iniciales(usuario) {
  const clean = String(usuario || 'SY').replace(/[^a-zA-Z0-9]/g, '')
  return clean.slice(0, 2).toUpperCase() || 'SY'
}

function accionBadge(accion) {
  const a = String(accion || '').toUpperCase()
  if (a === 'DELETE') {
    return 'bg-rose-600 text-white border-rose-600 font-bold'
  }
  if (a.includes('ALERTA') || a.includes('CANCEL')) {
    return 'bg-amber-100 text-amber-900 border-amber-200 font-bold'
  }
  if (a.includes('REGISTRO') || a.includes('CREAR')) {
    return 'bg-sapphire-50 text-sapphire-700 border-sapphire-200'
  }
  if (a.includes('ALTA')) {
    return 'bg-clinical-50 text-clinical-700 border-clinical-200'
  }
  if (a.includes('UPDATE') || a.includes('REABAST') || a.includes('CAMBIO')) {
    return 'bg-slate-100 text-slate-700 border-slate-200'
  }
  return 'bg-sky-50 text-sky-700 border-sky-200'
}

function formatearFecha(str) {
  if (!str) return ''
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return str
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
