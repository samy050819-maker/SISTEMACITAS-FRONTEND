<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <span>🩺</span> {{ esPaciente ? 'Mi Historia Clínica e Incapacidades' : 'Historia Clínica, Recetas e Incapacidades' }}
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          HU03, HU04, HU05 & HU07: Aislamiento automático en Oracle VPD según sesión autenticada ({{ currentUser?.usuario }}).
        </p>
      </div>

      <button
        v-if="puedeEscribir"
        @click="mostrarFormulario = !mostrarFormulario"
        class="px-4 py-2 rounded-lg bg-clinical-600 hover:bg-clinical-700 text-white text-sm font-semibold shadow-xs self-start transition"
      >
        {{ mostrarFormulario ? '✕ Cerrar Formulario' : '+ Registrar Consulta Médica' }}
      </button>
    </div>

    <AlertBanner
      :visible="alert.visible"
      :type="alert.type"
      :title="alert.title"
      :message="alert.message"
      :oracle-code="alert.oracleCode"
      @close="alert.visible = false"
    />

    <!-- Registrar Nueva Consulta (solo Médico / Admin) -->
    <div v-if="mostrarFormulario && puedeEscribir" class="mb-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h3 class="font-semibold text-slate-800 text-sm">Registro de Consulta Médica (HU03 / HU04)</h3>
        <span class="text-xs text-slate-400">Solo citas Programadas / Confirmadas</span>
      </div>

      <form @submit.prevent="guardarConsulta" class="p-6 space-y-5">
        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            1. Seleccione Cita Médica *
          </label>
          <select
            v-model="form.idCita"
            required
            class="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
          >
            <option value="" disabled>-- Seleccione una cita pendiente de atención --</option>
            <option v-for="c in citasAtendibles" :key="c.idCita" :value="c.idCita">
              Cita #{{ c.idCita }} — {{ c.nombrePaciente }} — {{ formatearFecha(c.fechaHoraInicio) }} ({{ c.estado }})
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            2. Diagnóstico Médico *
          </label>
          <textarea
            v-model="form.diagnostico"
            required
            rows="3"
            placeholder="Ingrese diagnóstico clínico..."
            class="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
          ></textarea>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            3. Notas de Evolución / Plan
          </label>
          <textarea
            v-model="form.notas"
            rows="2"
            placeholder="Indicaciones clínicas..."
            class="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2 border-t border-slate-100">
          <button type="button" @click="mostrarFormulario = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="guardando"
            class="px-6 py-2 rounded-lg bg-clinical-600 hover:bg-clinical-700 text-white text-sm font-semibold"
          >
            {{ guardando ? 'Guardando...' : 'Guardar Consulta' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Tabs: Historias Clínicas vs Incapacidades -->
    <div class="mb-4 flex gap-2 border-b border-slate-200">
      <button
        @click="tab = 'historias'"
        class="px-4 py-2 text-sm font-semibold border-b-2 transition"
        :class="tab === 'historias' ? 'border-clinical-600 text-clinical-700' : 'border-transparent text-slate-500 hover:text-slate-800'"
      >
        Historias Clínicas ({{ historias.length }})
      </button>
      <button
        @click="tab = 'incapacidades'"
        class="px-4 py-2 text-sm font-semibold border-b-2 transition"
        :class="tab === 'incapacidades' ? 'border-clinical-600 text-clinical-700' : 'border-transparent text-slate-500 hover:text-slate-800'"
      >
        Incapacidades ({{ incapacidades.length }})
      </button>
    </div>

    <!-- Tabla Historias -->
    <div v-if="tab === 'historias'" class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-5 py-3.5">Historia</th>
              <th class="px-5 py-3.5">Paciente</th>
              <th class="px-5 py-3.5">Médico</th>
              <th class="px-5 py-3.5">Fecha Cita</th>
              <th class="px-5 py-3.5">Diagnóstico</th>
              <th class="px-5 py-3.5">Notas Médicas</th>
              <th v-if="puedeEscribir" class="px-5 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="cargando">
              <td :colspan="puedeEscribir ? 7 : 6" class="px-6 py-8 text-center text-slate-400">
                Consultando historias clínicas protegidas por VPD...
              </td>
            </tr>
            <tr v-else-if="historias.length === 0">
              <td :colspan="puedeEscribir ? 7 : 6" class="px-6 py-8 text-center text-slate-400">
                No hay historias clínicas visibles para tu usuario.
              </td>
            </tr>
            <tr v-for="hist in historias" :key="hist.idHistoria" class="hover:bg-slate-50/80">
              <td class="px-5 py-4 font-mono font-medium text-slate-900">
                #{{ hist.idHistoria }}
                <div class="text-[10px] text-slate-400">Cita #{{ hist.idCita }}</div>
              </td>
              <td class="px-5 py-4 font-semibold text-slate-800">{{ hist.nombrePaciente }}</td>
              <td class="px-5 py-4">
                <div class="font-medium text-slate-800">{{ hist.nombreMedico }}</div>
                <div class="text-xs font-mono text-clinical-600">@{{ hist.medicoUsuario }}</div>
              </td>
              <td class="px-5 py-4 text-xs text-slate-600">{{ formatearFecha(hist.fechaCita) }}</td>
              <td class="px-5 py-4 max-w-xs"><p class="font-medium text-slate-800">{{ hist.diagnostico }}</p></td>
              <td class="px-5 py-4 max-w-sm text-xs text-slate-600"><p>{{ hist.notas || 'Sin notas' }}</p></td>
              <td v-if="puedeEscribir" class="px-5 py-4 text-right whitespace-nowrap space-x-1">
                <button
                  @click="abrirModalEditar(hist)"
                  class="px-2 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium"
                >
                  Editar
                </button>
                <button
                  @click="abrirModalReceta(hist)"
                  class="px-2 py-1 rounded border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-medium"
                >
                  + Receta
                </button>
                <button
                  @click="abrirModalIncapacidad(hist)"
                  class="px-2 py-1 rounded border border-sky-300 text-sky-700 hover:bg-sky-50 text-xs font-medium"
                >
                  + Incapacidad
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tabla Incapacidades -->
    <div v-else class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-5 py-3.5">ID</th>
              <th class="px-5 py-3.5">Historia / Cita</th>
              <th class="px-5 py-3.5">Paciente</th>
              <th class="px-5 py-3.5">Médico</th>
              <th class="px-5 py-3.5">Vigencia</th>
              <th class="px-5 py-3.5">Motivo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="incapacidades.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-slate-400">No hay incapacidades registradas.</td>
            </tr>
            <tr v-for="inc in incapacidades" :key="inc.idIncapacidad" class="hover:bg-slate-50/80">
              <td class="px-5 py-4 font-mono font-medium text-slate-900">#{{ inc.idIncapacidad }}</td>
              <td class="px-5 py-4 text-xs">Hist #{{ inc.idHistoria }} · Cita #{{ inc.idCita }}</td>
              <td class="px-5 py-4 font-semibold text-slate-800">{{ inc.nombrePaciente }}</td>
              <td class="px-5 py-4 text-slate-700">{{ inc.nombreMedico }}</td>
              <td class="px-5 py-4 font-mono text-xs">{{ inc.fechaInicio }} → {{ inc.fechaFin }}</td>
              <td class="px-5 py-4 text-xs text-slate-700">{{ inc.motivo }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Editar Historia (dispara TRG_AUDIT_HISTORIA) -->
    <div v-if="modalEditar.abierto" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div class="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div class="bg-clinical-700 px-6 py-4 text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Editar Historia #{{ modalEditar.idHistoria }} (Auditado HU08)</h3>
          <button @click="modalEditar.abierto = false" class="text-white/80 hover:text-white">✕</button>
        </div>
        <form @submit.prevent="guardarEdicion" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Diagnóstico *</label>
            <textarea v-model="modalEditar.diagnostico" required rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"></textarea>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Notas Médicas</label>
            <textarea v-model="modalEditar.notas" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="modalEditar.abierto = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancelar</button>
            <button type="submit" class="px-5 py-2 rounded-lg bg-clinical-600 text-white text-sm font-semibold">Actualizar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Formular Receta (HU05) -->
    <div v-if="modalReceta.abierto" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div class="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
        <div class="bg-emerald-700 px-6 py-4 text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Formular Receta Médica — Historia #{{ modalReceta.idHistoria }}</h3>
          <button @click="modalReceta.abierto = false" class="text-white/80 hover:text-white">✕</button>
        </div>
        <form @submit.prevent="guardarReceta" class="p-6 space-y-4 overflow-y-auto">
          <div
            v-for="(item, idx) in modalReceta.items"
            :key="idx"
            class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div class="flex justify-between items-center">
              <span class="text-xs font-bold text-slate-600 uppercase">Medicamento #{{ idx + 1 }}</span>
              <button
                v-if="modalReceta.items.length > 1"
                type="button"
                @click="modalReceta.items.splice(idx, 1)"
                class="text-xs text-rose-600 hover:underline"
              >
                Quitar
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="sm:col-span-2">
                <select v-model="item.idMedicamento" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                  <option value="" disabled>-- Seleccione medicamento --</option>
                  <option v-for="m in medicamentos" :key="m.idMedicamento" :value="m.idMedicamento">
                    {{ m.nombre }} ({{ m.presentacion }}) — Stock: {{ m.stockDisponible }}
                  </option>
                </select>
              </div>
              <div>
                <input v-model.number="item.cantidad" type="number" min="1" required placeholder="Cant." class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
            </div>
            <input
              v-model="item.descripcionUso"
              type="text"
              maxlength="200"
              placeholder="Posología / indicaciones (ej. 1 tableta cada 8 horas por 5 días)"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="button"
            @click="modalReceta.items.push({ idMedicamento: '', cantidad: 1, descripcionUso: '' })"
            class="text-xs font-semibold text-emerald-700 hover:underline"
          >
            + Agregar otro medicamento
          </button>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="modalReceta.abierto = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancelar</button>
            <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
              Emitir Receta
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Emitir Incapacidad -->
    <div v-if="modalIncapacidad.abierto" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div class="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div class="bg-sky-700 px-6 py-4 text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Emitir Incapacidad — Historia #{{ modalIncapacidad.idHistoria }}</h3>
          <button @click="modalIncapacidad.abierto = false" class="text-white/80 hover:text-white">✕</button>
        </div>
        <form @submit.prevent="guardarIncapacidad" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Fecha Inicio *</label>
              <input v-model="modalIncapacidad.fechaInicio" type="date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Fecha Fin *</label>
              <input v-model="modalIncapacidad.fechaFin" type="date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Motivo *</label>
            <textarea v-model="modalIncapacidad.motivo" required rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="modalIncapacidad.abierto = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancelar</button>
            <button type="submit" class="px-5 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold">Emitir</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import { currentUser, userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const esPaciente = computed(() => userRole.value === 'PACIENTE')
const puedeEscribir = computed(() => ['MEDICO', 'ADMINISTRADOR'].includes(userRole.value))

const tab = ref('historias')
const historias = ref([])
const incapacidades = ref([])
const citasDisponibles = ref([])
const medicamentos = ref([])
const cargando = ref(false)
const guardando = ref(false)
const mostrarFormulario = ref(false)

const citasAtendibles = computed(() =>
  citasDisponibles.value.filter((c) => c.idEstado === 501 || c.idEstado === 502)
)

const form = reactive({
  idCita: '',
  diagnostico: '',
  notas: ''
})

const modalEditar = reactive({
  abierto: false,
  idHistoria: null,
  diagnostico: '',
  notas: ''
})

const modalReceta = reactive({
  abierto: false,
  idHistoria: null,
  items: [{ idMedicamento: '', cantidad: 1, descripcionUso: '' }]
})

const modalIncapacidad = reactive({
  abierto: false,
  idHistoria: null,
  fechaInicio: '2026-10-15',
  fechaFin: '2026-10-17',
  motivo: ''
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

onMounted(async () => {
  const reqs = [cargarHistorias(), cargarIncapacidades()]
  if (puedeEscribir.value) {
    reqs.push(cargarCitas(), cargarMedicamentos())
  }
  await Promise.all(reqs)
})

async function cargarHistorias() {
  cargando.value = true
  try {
    const res = await api.get('/historias')
    historias.value = res.data || []
  } catch (err) {
    handleError(err, 'Error al consultar historias clínicas')
  } finally {
    cargando.value = false
  }
}

async function cargarIncapacidades() {
  try {
    const res = await api.get('/historias/incapacidades')
    incapacidades.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarCitas() {
  try {
    const res = await api.get('/citas')
    citasDisponibles.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarMedicamentos() {
  try {
    const res = await api.get('/farmacia/medicamentos')
    medicamentos.value = res.data || []
  } catch (err) {
    console.error(err)
  }
}

async function guardarConsulta() {
  guardando.value = true
  alert.visible = false
  try {
    const res = await api.post('/historias', form)
    showAlert('success', 'Consulta Guardada', `${res.data.mensaje}${res.data.idHistoria ? ` (Historia #${res.data.idHistoria})` : ''}`)
    form.idCita = ''
    form.diagnostico = ''
    form.notas = ''
    mostrarFormulario.value = false
    await Promise.all([cargarHistorias(), cargarCitas()])
  } catch (err) {
    handleError(err, 'Error al registrar consulta médica')
  } finally {
    guardando.value = false
  }
}

function abrirModalEditar(hist) {
  modalEditar.idHistoria = hist.idHistoria
  modalEditar.diagnostico = hist.diagnostico
  modalEditar.notas = hist.notas || ''
  modalEditar.abierto = true
}

async function guardarEdicion() {
  try {
    const res = await api.put(`/historias/${modalEditar.idHistoria}`, {
      diagnostico: modalEditar.diagnostico,
      notas: modalEditar.notas
    })
    modalEditar.abierto = false
    showAlert('success', 'Historia Actualizada', `${res.data.mensaje}. Cambio auditado en LOG_AUDITORIA.`)
    await cargarHistorias()
  } catch (err) {
    handleError(err, 'Error al actualizar historia clínica')
  }
}

function abrirModalReceta(hist) {
  modalReceta.idHistoria = hist.idHistoria
  modalReceta.items = [{ idMedicamento: '', cantidad: 1, descripcionUso: '' }]
  modalReceta.abierto = true
}

async function guardarReceta() {
  try {
    const payload = {
      idHistoria: modalReceta.idHistoria,
      items: modalReceta.items.map((it) => ({
        idMedicamento: Number(it.idMedicamento),
        cantidad: Number(it.cantidad),
        descripcionUso: it.descripcionUso
      }))
    }
    const res = await api.post('/farmacia/recetas', payload)
    modalReceta.abierto = false
    showAlert('success', 'Receta Emitida', `${res.data.mensaje} (#${res.data.idReceta}). Disponible en Farmacia.`)
  } catch (err) {
    handleError(err, 'Error al emitir receta médica')
  }
}

function abrirModalIncapacidad(hist) {
  modalIncapacidad.idHistoria = hist.idHistoria
  modalIncapacidad.motivo = ''
  modalIncapacidad.abierto = true
}

async function guardarIncapacidad() {
  try {
    const res = await api.post('/historias/incapacidades', {
      idHistoria: modalIncapacidad.idHistoria,
      fechaInicio: modalIncapacidad.fechaInicio,
      fechaFin: modalIncapacidad.fechaFin,
      motivo: modalIncapacidad.motivo
    })
    modalIncapacidad.abierto = false
    showAlert('success', 'Incapacidad Emitida', `${res.data.mensaje} (#${res.data.idIncapacidad})`)
    await cargarIncapacidades()
  } catch (err) {
    handleError(err, 'Error al emitir incapacidad')
  }
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return ''
  return new Date(fechaStr).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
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
