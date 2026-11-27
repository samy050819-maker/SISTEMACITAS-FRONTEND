<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <span>🛡️</span> Auditoría del Sistema (HU06 & HU08)
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Trazabilidad de modificaciones a historias clínicas, cancelaciones masivas, alertas de stock y gestión de usuarios en LOG_AUDITORIA.
      </p>
    </div>

    <AlertBanner
      :visible="alert.visible"
      :type="alert.type"
      :title="alert.title"
      :message="alert.message"
      :oracle-code="alert.oracleCode"
      @close="alert.visible = false"
    />

    <!-- Filtros -->
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-wrap items-end gap-4">
      <div>
        <label class="block text-[10px] font-bold uppercase text-slate-500 mb-1">Acción</label>
        <select v-model="filtros.accion" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white">
          <option value="">Todas</option>
          <option value="UPDATE">UPDATE</option>
          <option value="DELETE">DELETE</option>
          <option value="ALERTA STOCK">ALERTA STOCK</option>
          <option value="CANCELACION MASIVA">CANCELACION MASIVA</option>
          <option value="REGISTRO PACIENTE">REGISTRO PACIENTE</option>
          <option value="ALTA STAFF">ALTA STAFF</option>
          <option value="CAMBIO ESTADO USUARIO">CAMBIO ESTADO USUARIO</option>
          <option value="REABASTECIMIENTO">REABASTECIMIENTO</option>
        </select>
      </div>

      <div>
        <label class="block text-[10px] font-bold uppercase text-slate-500 mb-1">Tabla Afectada</label>
        <select v-model="filtros.tablaAfectada" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white">
          <option value="">Todas</option>
          <option value="TBL_HISTORIAS_CLINICAS">TBL_HISTORIAS_CLINICAS</option>
          <option value="TBL_STOCK_FARMACIA">TBL_STOCK_FARMACIA</option>
          <option value="TBL_CITAS">TBL_CITAS</option>
          <option value="TBL_USUARIOS">TBL_USUARIOS</option>
          <option value="TBL_PACIENTES">TBL_PACIENTES</option>
        </select>
      </div>

      <div>
        <label class="block text-[10px] font-bold uppercase text-slate-500 mb-1">Desde</label>
        <input v-model="filtros.fechaInicio" type="date" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm" />
      </div>

      <div>
        <label class="block text-[10px] font-bold uppercase text-slate-500 mb-1">Hasta</label>
        <input v-model="filtros.fechaFin" type="date" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm" />
      </div>

      <button
        @click="cargarAuditoria"
        class="px-4 py-1.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 text-white text-sm font-semibold"
      >
        Filtrar
      </button>
    </div>

    <!-- Tabla -->
    <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-5 py-3.5">ID</th>
              <th class="px-5 py-3.5">Fecha y Hora</th>
              <th class="px-5 py-3.5">Usuario</th>
              <th class="px-5 py-3.5">Acción</th>
              <th class="px-5 py-3.5">Tabla</th>
              <th class="px-5 py-3.5">Detalles</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="cargando">
              <td colspan="6" class="px-6 py-8 text-center text-slate-400">Cargando registros de auditoría...</td>
            </tr>
            <tr v-else-if="logs.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-slate-400">No se encontraron eventos de auditoría.</td>
            </tr>
            <tr v-for="log in logs" :key="log.idLog" class="hover:bg-slate-50/80">
              <td class="px-5 py-3.5 font-mono text-xs text-slate-900">#{{ log.idLog }}</td>
              <td class="px-5 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">{{ formatearFecha(log.fechaHora) }}</td>
              <td class="px-5 py-3.5 font-mono text-xs font-semibold text-clinical-700">{{ log.usuarioOracle }}</td>
              <td class="px-5 py-3.5">
                <span :class="accionBadge(log.accion)" class="px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap">
                  {{ log.accion }}
                </span>
              </td>
              <td class="px-5 py-3.5 font-mono text-xs text-slate-700">{{ log.tablaAfectada }}</td>
              <td class="px-5 py-3.5 text-xs text-slate-700">{{ log.detalles }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'

const logs = ref([])
const cargando = ref(false)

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

onMounted(cargarAuditoria)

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

function accionBadge(accion) {
  if (accion === 'ALERTA STOCK' || accion === 'DELETE') return 'bg-rose-100 text-rose-800'
  if (accion === 'UPDATE' || accion === 'CANCELACION MASIVA') return 'bg-amber-100 text-amber-800'
  return 'bg-sky-100 text-sky-800'
}

function formatearFecha(str) {
  if (!str) return ''
  return new Date(str).toLocaleString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}
</script>
