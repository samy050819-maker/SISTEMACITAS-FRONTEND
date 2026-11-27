<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <span>📋</span> {{ tituloVista }}
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          {{ subtituloVista }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <RouterLink
          v-if="puedeReservar"
          to="/agendar"
          class="px-4 py-2.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 text-white text-sm font-semibold shadow-xs transition"
        >
          + Agendar Cita
        </RouterLink>
        <button
          v-if="esAdmin"
          @click="mostrarModalMasiva = true"
          class="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-xs flex items-center gap-2 transition"
        >
          <span>⚠️</span> Cancelación Masiva (HU09)
        </button>
      </div>
    </div>

    <AlertBanner
      :visible="alert.visible"
      :type="alert.type"
      :title="alert.title"
      :message="alert.message"
      :oracle-code="alert.oracleCode"
      @close="alert.visible = false"
    />

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <label class="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Filtrar por Estado:
        </label>
        <select
          v-model="filtroEstado"
          @change="cargarCitas"
          class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500 bg-white"
        >
          <option value="">Todos los estados</option>
          <option v-for="est in estadosCita" :key="est.idParametro" :value="est.idParametro">
            {{ est.valor }} ({{ est.idParametro }})
          </option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <input
          v-model="busquedaTexto"
          type="text"
          placeholder="Buscar paciente, médico, #cita..."
          class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500 w-64"
        />
        <button
          @click="cargarCitas"
          class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition"
        >
          🔄 Actualizar
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-6 py-3.5">ID Cita</th>
              <th class="px-6 py-3.5">Paciente</th>
              <th class="px-6 py-3.5">Médico / Especialidad</th>
              <th class="px-6 py-3.5">Fecha y Horario</th>
              <th class="px-6 py-3.5">Estado</th>
              <th class="px-6 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="cargando">
              <td colspan="6" class="px-6 py-8 text-center text-slate-400">
                <span class="animate-pulse">Cargando citas...</span>
              </td>
            </tr>
            <tr v-else-if="citasFiltradas.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-slate-400">
                No se encontraron citas con los filtros aplicados.
              </td>
            </tr>
            <tr
              v-for="cita in citasFiltradas"
              :key="cita.idCita"
              class="hover:bg-slate-50/80 transition"
            >
              <td class="px-6 py-4 font-mono font-medium text-slate-900">#{{ cita.idCita }}</td>
              <td class="px-6 py-4 font-semibold text-slate-800">{{ cita.nombrePaciente }}</td>
              <td class="px-6 py-4">
                <div class="text-slate-800 font-medium">{{ cita.nombreMedico }}</div>
                <div class="text-xs text-slate-400">{{ cita.especialidad }}</div>
              </td>
              <td class="px-6 py-4">
                <div class="font-medium text-slate-700">{{ formatearFecha(cita.fechaHoraInicio) }}</div>
                <div class="text-xs text-slate-400">
                  {{ formatearHora(cita.fechaHoraInicio) }} - {{ formatearHora(cita.fechaHoraFin) }}
                </div>
              </td>
              <td class="px-6 py-4">
                <span :class="badgeClass(cita.idEstado)" class="px-2.5 py-1 rounded-full text-xs font-semibold inline-block">
                  {{ cita.estado }}
                </span>
              </td>
              <td class="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                <button
                  v-if="cita.idEstado === 501 && puedeConfirmarOCancelar"
                  @click="confirmarCita(cita.idCita)"
                  :disabled="procesandoId === cita.idCita"
                  class="px-2.5 py-1 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-medium transition disabled:opacity-50"
                >
                  Confirmar
                </button>
                <button
                  v-if="(cita.idEstado === 501 || cita.idEstado === 502) && puedeMarcarNoAsistio"
                  @click="marcarNoAsistio(cita.idCita)"
                  :disabled="procesandoId === cita.idCita"
                  class="px-2.5 py-1 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50 text-xs font-medium transition disabled:opacity-50"
                >
                  No Asistió
                </button>
                <button
                  v-if="(cita.idEstado === 501 || cita.idEstado === 502) && puedeConfirmarOCancelar"
                  @click="cancelarCitaIndividual(cita.idCita)"
                  :disabled="procesandoId === cita.idCita"
                  class="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-medium transition disabled:opacity-50"
                >
                  Cancelar
                </button>
                <span
                  v-if="cita.idEstado !== 501 && cita.idEstado !== 502"
                  class="text-xs text-slate-400 italic"
                >
                  Sin acciones
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
        <span>Mostrando {{ citasFiltradas.length }} citas</span>
        <span>Total en vista: {{ citas.length }}</span>
      </div>
    </div>

    <!-- Modal Cancelación Masiva (solo Administrador) -->
    <div
      v-if="mostrarModalMasiva && esAdmin"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
    >
      <div class="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div class="bg-rose-600 px-6 py-4 text-white flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-xl">🚨</span>
            <h3 class="font-bold text-base">Cancelación Masiva de Citas (HU09)</h3>
          </div>
          <button @click="mostrarModalMasiva = false" class="text-white/80 hover:text-white text-lg">✕</button>
        </div>

        <form @submit.prevent="ejecutarCancelacionMasiva" class="p-6 space-y-4">
          <p class="text-xs text-slate-600 leading-relaxed">
            Ejecuta <span class="font-mono font-semibold">PKG_CITAS.PRC_CANCELACION_MASIVA</span> mediante
            <span class="font-mono">BULK COLLECT + FORALL</span>, cancelando las citas activas del médico en la fecha y registrando la auditoría.
          </p>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Médico *</label>
            <select
              v-model="masivaForm.idMedico"
              required
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500 bg-white"
            >
              <option value="" disabled>-- Seleccione médico --</option>
              <option v-for="m in medicos" :key="m.idMedico" :value="m.idMedico">
                Dr(a). {{ m.nombreCompleto }} ({{ m.especialidad }})
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Fecha *</label>
            <input
              type="date"
              v-model="masivaForm.fecha"
              required
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500 bg-white"
            />
          </div>

          <div class="border-t border-slate-100 pt-4 flex justify-end gap-3">
            <button
              type="button"
              @click="mostrarModalMasiva = false"
              class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="ejecutandoMasiva"
              class="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-xs"
            >
              {{ ejecutandoMasiva ? 'Procesando...' : 'Ejecutar Cancelación' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import { userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const esAdmin = computed(() => userRole.value === 'ADMINISTRADOR')
const puedeReservar = computed(() => ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeConfirmarOCancelar = computed(() => ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeMarcarNoAsistio = computed(() => ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))

const tituloVista = computed(() => {
  if (userRole.value === 'PACIENTE') return 'Mis Citas Médicas'
  if (userRole.value === 'MEDICO') return 'Mi Agenda de Citas'
  return 'Gestión y Cancelación de Citas'
})

const subtituloVista = computed(() => {
  if (userRole.value === 'PACIENTE') return 'Consulta, confirma o cancela tus citas médicas programadas.'
  if (userRole.value === 'MEDICO') return 'Visualiza tus citas asignadas y registra inasistencias.'
  return 'HU02 & HU09: Confirmación, cancelación individual y cancelación masiva de citas.'
})

const citas = ref([])
const estadosCita = ref([])
const medicos = ref([])
const filtroEstado = ref('')
const busquedaTexto = ref('')
const cargando = ref(false)
const procesandoId = ref(null)
const mostrarModalMasiva = ref(false)
const ejecutandoMasiva = ref(false)

const masivaForm = reactive({
  idMedico: '',
  fecha: '2026-10-15'
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

const citasFiltradas = computed(() => {
  if (!busquedaTexto.value) return citas.value
  const q = busquedaTexto.value.toLowerCase()
  return citas.value.filter(
    (c) =>
      (c.nombrePaciente && c.nombrePaciente.toLowerCase().includes(q)) ||
      (c.nombreMedico && c.nombreMedico.toLowerCase().includes(q)) ||
      (c.especialidad && c.especialidad.toLowerCase().includes(q)) ||
      String(c.idCita).includes(q)
  )
})

onMounted(async () => {
  const reqs = [cargarEstados(), cargarCitas()]
  if (esAdmin.value) reqs.push(cargarMedicos())
  await Promise.all(reqs)
})

async function cargarEstados() {
  try {
    const res = await api.get('/parametros/ESTADO_CITA')
    estadosCita.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarMedicos() {
  try {
    const res = await api.get('/medicos')
    medicos.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarCitas() {
  cargando.value = true
  try {
    const params = {}
    if (filtroEstado.value) params.idEstado = filtroEstado.value
    const res = await api.get('/citas', { params })
    citas.value = res.data || []
  } catch (err) {
    handleError(err, 'Error al cargar citas')
  } finally {
    cargando.value = false
  }
}

async function confirmarCita(idCita) {
  procesandoId.value = idCita
  try {
    const res = await api.put(`/citas/${idCita}/confirmar`)
    showAlert('success', 'Cita Confirmada', res.data.mensaje)
    await cargarCitas()
  } catch (err) {
    handleError(err, 'Error al confirmar la cita')
  } finally {
    procesandoId.value = null
  }
}

async function marcarNoAsistio(idCita) {
  if (!confirm(`¿Marcar la cita #${idCita} como No Asistió?`)) return
  procesandoId.value = idCita
  try {
    const res = await api.put(`/citas/${idCita}/no-asistio`)
    showAlert('success', 'Estado Actualizado', res.data.mensaje)
    await cargarCitas()
  } catch (err) {
    handleError(err, 'Error al actualizar estado de cita')
  } finally {
    procesandoId.value = null
  }
}

async function cancelarCitaIndividual(idCita) {
  if (!confirm(`¿Confirma la cancelación de la cita #${idCita}?`)) return
  procesandoId.value = idCita
  try {
    const res = await api.put(`/citas/${idCita}/cancelar`)
    showAlert('success', 'Cita Cancelada', res.data.mensaje)
    await cargarCitas()
  } catch (err) {
    handleError(err, 'Error al cancelar la cita')
  } finally {
    procesandoId.value = null
  }
}

async function ejecutarCancelacionMasiva() {
  if (!confirm('¿Confirma la cancelación masiva de citas para el médico y fecha especificados?')) return
  ejecutandoMasiva.value = true
  try {
    const res = await api.post('/citas/cancelacion-masiva', masivaForm)
    showAlert('success', 'Cancelación Masiva Exitosa', res.data.mensaje)
    mostrarModalMasiva.value = false
    await cargarCitas()
  } catch (err) {
    handleError(err, 'Error en cancelación masiva')
  } finally {
    ejecutandoMasiva.value = false
  }
}

function badgeClass(idEstado) {
  switch (idEstado) {
    case 501: return 'bg-blue-100 text-blue-800'
    case 502: return 'bg-emerald-100 text-emerald-800'
    case 503: return 'bg-indigo-100 text-indigo-800'
    case 504: return 'bg-rose-100 text-rose-800'
    case 505: return 'bg-slate-200 text-slate-800'
    default: return 'bg-slate-100 text-slate-700'
  }
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return ''
  return new Date(fechaStr).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatearHora(fechaStr) {
  if (!fechaStr) return ''
  return new Date(fechaStr).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

function showAlert(type, title, message, oracleCode = null) {
  alert.type = type
  alert.title = title
  alert.message = message
  alert.oracleCode = oracleCode
  alert.visible = true
}

function handleError(err, defaultTitle) {
  if (err.response?.data) {
    const { codigoOracle, mensaje } = err.response.data
    showAlert('error', defaultTitle, mensaje || 'Error en la operación', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
