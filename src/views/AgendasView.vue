<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <span>🗓️</span> Gestión de Agendas Médicas
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Creación y administración de bloques horarios disponibles en TBL_AGENDAS_MEDICOS.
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

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Crear Bloque -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-24">
          <div class="bg-gradient-to-r from-clinical-600 to-clinical-700 px-6 py-4 text-white">
            <h2 class="font-semibold text-sm">Nuevo Bloque de Agenda</h2>
            <p class="text-xs text-clinical-100">Habilita franjas para reserva de citas</p>
          </div>

          <form @submit.prevent="crearBloque" class="p-6 space-y-4">
            <div v-if="!esMedico">
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Médico *
              </label>
              <select
                v-model="form.idMedico"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
              >
                <option value="" disabled>-- Seleccione médico --</option>
                <option v-for="m in medicos" :key="m.idMedico" :value="m.idMedico">
                  Dr(a). {{ m.nombreCompleto }} ({{ m.especialidad }})
                </option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Fecha *
              </label>
              <input
                v-model="form.fecha"
                type="date"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Hora Inicio *
                </label>
                <input
                  v-model="form.horaInicio"
                  type="time"
                  required
                  class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Hora Fin *
                </label>
                <input
                  v-model="form.horaFin"
                  type="time"
                  required
                  class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
                />
              </div>
            </div>

            <button
              type="submit"
              :disabled="guardando"
              class="w-full py-2.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 disabled:opacity-50 text-white font-semibold text-sm shadow-xs transition"
            >
              {{ guardando ? 'Creando bloque...' : '+ Crear Bloque de Agenda' }}
            </button>
          </form>
        </div>
      </div>

      <!-- Listado de Bloques -->
      <div class="lg:col-span-2 space-y-4">
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-if="!esMedico"
              v-model="filtroMedico"
              @change="cargarAgendas"
              class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">Todos los médicos</option>
              <option v-for="m in medicos" :key="m.idMedico" :value="m.idMedico">
                Dr(a). {{ m.nombreCompleto }}
              </option>
            </select>
            <input
              v-model="filtroFecha"
              type="date"
              @change="cargarAgendas"
              class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
            />
            <button
              v-if="filtroFecha || filtroMedico"
              @click="limpiarFiltros"
              class="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              Limpiar filtros
            </button>
          </div>
          <button
            @click="cargarAgendas"
            class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
          >
            🔄 Actualizar
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-slate-600">
              <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th class="px-5 py-3">ID</th>
                  <th class="px-5 py-3">Médico</th>
                  <th class="px-5 py-3">Fecha y Rango</th>
                  <th class="px-5 py-3">Estado</th>
                  <th class="px-5 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-if="cargando">
                  <td colspan="5" class="px-5 py-8 text-center text-slate-400">Cargando bloques...</td>
                </tr>
                <tr v-else-if="agendas.length === 0">
                  <td colspan="5" class="px-5 py-8 text-center text-slate-400">No hay bloques registrados para el filtro.</td>
                </tr>
                <tr v-for="ag in agendas" :key="ag.idAgenda" class="hover:bg-slate-50/80">
                  <td class="px-5 py-3.5 font-mono font-medium text-slate-900">#{{ ag.idAgenda }}</td>
                  <td class="px-5 py-3.5">
                    <div class="font-semibold text-slate-800">{{ ag.nombreMedico }}</div>
                    <div class="text-xs text-slate-400">{{ ag.especialidad }}</div>
                  </td>
                  <td class="px-5 py-3.5">
                    <div class="font-medium text-slate-800">{{ formatearFecha(ag.fechaHoraInicio) }}</div>
                    <div class="text-xs text-slate-500">
                      {{ formatearHora(ag.fechaHoraInicio) }} - {{ formatearHora(ag.fechaHoraFin) }}
                    </div>
                  </td>
                  <td class="px-5 py-3.5">
                    <span :class="badgeClass(ag.idEstado)" class="px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      {{ ag.estado }}
                    </span>
                  </td>
                  <td class="px-5 py-3.5 text-right">
                    <button
                      v-if="ag.idEstado === 401 || ag.idEstado === 402"
                      @click="cancelarBloque(ag.idAgenda)"
                      class="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-medium"
                    >
                      Cancelar
                    </button>
                    <span v-else class="text-xs text-slate-400 italic">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import { userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const esMedico = computed(() => userRole.value === 'MEDICO')

const agendas = ref([])
const medicos = ref([])
const filtroMedico = ref('')
const filtroFecha = ref('')
const cargando = ref(false)
const guardando = ref(false)

const form = reactive({
  idMedico: '',
  fecha: '2026-10-20',
  horaInicio: '08:00',
  horaFin: '12:00'
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

onMounted(async () => {
  const reqs = [cargarAgendas()]
  if (!esMedico.value) reqs.push(cargarMedicos())
  await Promise.all(reqs)
})

async function cargarMedicos() {
  try {
    const res = await api.get('/medicos')
    medicos.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarAgendas() {
  cargando.value = true
  try {
    const params = {}
    if (filtroMedico.value) params.idMedico = filtroMedico.value
    if (filtroFecha.value) params.fecha = filtroFecha.value
    const res = await api.get('/agendas', { params })
    agendas.value = res.data || []
  } catch (err) {
    handleError(err, 'Error al cargar agendas')
  } finally {
    cargando.value = false
  }
}

async function crearBloque() {
  guardando.value = true
  alert.visible = false
  try {
    const payload = {
      idMedico: esMedico.value ? null : Number(form.idMedico),
      fechaHoraInicio: `${form.fecha}T${form.horaInicio}:00`,
      fechaHoraFin: `${form.fecha}T${form.horaFin}:00`
    }
    const res = await api.post('/agendas', payload)
    showAlert('success', 'Bloque Creado', `${res.data.mensaje} (#${res.data.idAgenda})`)
    await cargarAgendas()
  } catch (err) {
    handleError(err, 'No se pudo crear el bloque de agenda')
  } finally {
    guardando.value = false
  }
}

async function cancelarBloque(idAgenda) {
  if (!confirm(`¿Confirma cancelar el bloque de agenda #${idAgenda}?`)) return
  try {
    const res = await api.put(`/agendas/${idAgenda}/cancelar`)
    showAlert('success', 'Bloque Cancelado', res.data.mensaje)
    await cargarAgendas()
  } catch (err) {
    handleError(err, 'No se pudo cancelar el bloque')
  }
}

function limpiarFiltros() {
  filtroMedico.value = ''
  filtroFecha.value = ''
  cargarAgendas()
}

function badgeClass(idEstado) {
  switch (idEstado) {
    case 401: return 'bg-emerald-100 text-emerald-800'
    case 402: return 'bg-amber-100 text-amber-800'
    case 403: return 'bg-rose-100 text-rose-800'
    case 404: return 'bg-slate-200 text-slate-700'
    default: return 'bg-slate-100 text-slate-700'
  }
}

function formatearFecha(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatearHora(str) {
  if (!str) return ''
  return new Date(str).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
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
    showAlert('error', defaultTitle, mensaje || 'Error en Oracle Database.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
