<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <span>💊</span> {{ esPaciente ? 'Mis Recetas Médicas' : 'Farmacia, Dispensación e Inventario' }}
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        {{ esPaciente
          ? 'Consulta tus medicamentos formulados y el estado de entrega en farmacia.'
          : 'HU05 & HU06: Dispensación transaccional, control de stock mínimo y alertas automáticas.' }}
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

    <!-- Vista exclusiva Paciente: Mis Recetas -->
    <div v-if="esPaciente" class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-slate-800 text-sm">Historial de Recetas Emitidas</h2>
          <p class="text-xs text-slate-400">Detalle de medicamentos formulados en tus consultas</p>
        </div>
        <button @click="cargarDatos" class="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">
          🔄 Actualizar
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-5 py-3"># Receta</th>
              <th class="px-5 py-3">Fecha</th>
              <th class="px-5 py-3">Médico</th>
              <th class="px-5 py-3">Medicamento</th>
              <th class="px-5 py-3">Posología</th>
              <th class="px-5 py-3 text-center">Formulado / Pend.</th>
              <th class="px-5 py-3">Estado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="cargando">
              <td colspan="7" class="px-5 py-8 text-center text-slate-400">Cargando tus recetas...</td>
            </tr>
            <tr v-else-if="recetas.length === 0">
              <td colspan="7" class="px-5 py-8 text-center text-slate-400">Aún no tienes recetas médicas emitidas.</td>
            </tr>
            <tr v-for="rec in recetas" :key="rec.idReceta + '-' + (rec.idDetalle || '')" class="hover:bg-slate-50/80">
              <td class="px-5 py-3.5 font-mono font-medium text-slate-900">#{{ rec.idReceta }}</td>
              <td class="px-5 py-3.5 text-xs">{{ rec.fechaEmision }}</td>
              <td class="px-5 py-3.5 text-xs font-medium text-slate-700">{{ rec.nombreMedico }}</td>
              <td class="px-5 py-3.5 font-semibold text-slate-800">{{ rec.nombreMedicamento || 'Sin detalle' }}</td>
              <td class="px-5 py-3.5 text-xs text-slate-500">{{ rec.descripcionUso || '-' }}</td>
              <td class="px-5 py-3.5 text-center font-mono text-xs">
                {{ rec.cantidadRecetada ?? '-' }} / <span class="font-bold">{{ rec.cantidadPendiente ?? '-' }}</span>
              </td>
              <td class="px-5 py-3.5">
                <span :class="estadoRecetaBadge(rec.idEstadoReceta)" class="px-2 py-0.5 rounded-full text-xs font-semibold">
                  {{ rec.estadoReceta }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Vista Farmacéutico / Administrador -->
    <template v-else>
      <!-- Alertas de Stock Mínimo (HU06) -->
      <div v-if="alertasStock.length > 0" class="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-amber-900 flex items-center gap-2">
            <span>⚠️</span> Alertas Recientes de Stock Mínimo (TRG_ALERTA_STOCK — HU06)
          </h3>
          <span class="text-xs font-semibold text-amber-700">{{ alertasStock.length }} alerta(s)</span>
        </div>
        <div class="space-y-1 max-h-32 overflow-y-auto text-xs text-amber-800">
          <div v-for="al in alertasStock.slice(0, 5)" :key="al.idLog" class="flex justify-between gap-4 border-b border-amber-200/60 pb-1">
            <span>{{ al.detalles }}</span>
            <span class="font-mono text-[11px] shrink-0">{{ al.fechaHora }}</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Dispensar Form -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-24">
            <div class="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-4 text-white">
              <h2 class="font-semibold text-sm flex items-center gap-2">
                <span>💉</span> Dispensar Medicamento
              </h2>
              <p class="text-xs text-emerald-100">PKG_FARMACIA.PRC_DISPENSAR_MEDICAMENTO</p>
            </div>

            <form @submit.prevent="dispensar" class="p-6 space-y-5">
              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  1. Ítem de Receta Pendiente *
                </label>
                <select
                  v-model="selectedKey"
                  required
                  @change="onItemSelected"
                  class="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="" disabled>-- Seleccione receta y medicamento --</option>
                  <option
                    v-for="rec in itemsDispensables"
                    :key="rec.idReceta + '-' + rec.idMedicamento"
                    :value="rec.idReceta + '-' + rec.idMedicamento"
                  >
                    Receta #{{ rec.idReceta }} — {{ rec.nombrePaciente }} ({{ rec.nombreMedicamento }}, pend: {{ rec.cantidadPendiente }})
                  </option>
                </select>
              </div>

              <div v-if="form.idMedicamento" class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <div><strong>Medicamento ID:</strong> {{ form.idMedicamento }}</div>
                <div><strong>Pendiente por entregar:</strong> {{ maxPendiente }}</div>
                <div><strong>Stock disponible:</strong> {{ stockItemSeleccionado }}</div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  2. Cantidad a Dispensar *
                </label>
                <input
                  type="number"
                  v-model.number="form.cantidad"
                  required
                  min="1"
                  :max="maxPendiente || undefined"
                  class="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                :disabled="dispensando || !form.idReceta || !form.idMedicamento"
                class="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm shadow-xs transition"
              >
                {{ dispensando ? 'Dispensando en Oracle...' : 'Dispensar Medicamento' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Recetas Pendientes & Inventario -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Recetas Pendientes -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h2 class="font-semibold text-slate-800 text-sm">Recetas Médicas Pendientes</h2>
                <p class="text-xs text-slate-400">Estados 601 (Emitida) y 602 (Dispensada Parcial)</p>
              </div>
              <button
                @click="cargarDatos"
                class="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                🔄 Actualizar
              </button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-slate-600">
                <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th class="px-4 py-3"># Receta</th>
                    <th class="px-4 py-3">Paciente</th>
                    <th class="px-4 py-3">Medicamento</th>
                    <th class="px-4 py-3 text-center">Pend. / Total</th>
                    <th class="px-4 py-3 text-center">Stock</th>
                    <th class="px-4 py-3">Estado</th>
                    <th class="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-if="cargando">
                    <td colspan="7" class="px-5 py-8 text-center text-slate-400">Cargando recetas pendientes...</td>
                  </tr>
                  <tr v-else-if="recetas.length === 0">
                    <td colspan="7" class="px-5 py-8 text-center text-slate-400">No hay recetas pendientes.</td>
                  </tr>
                  <tr v-for="rec in recetas" :key="rec.idReceta + '-' + (rec.idDetalle || rec.idMedicamento || '')" class="hover:bg-slate-50/80">
                    <td class="px-4 py-3 font-mono font-medium text-slate-900">#{{ rec.idReceta }}</td>
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-800 text-xs">{{ rec.nombrePaciente }}</div>
                      <div class="text-[11px] text-slate-400">Dr(a). {{ rec.nombreMedico }}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-medium text-slate-800 text-xs">{{ rec.nombreMedicamento || 'N/A' }}</div>
                      <div class="text-[11px] text-slate-400">{{ rec.descripcionUso || '' }}</div>
                    </td>
                    <td class="px-4 py-3 text-center font-mono text-xs">
                      <span class="font-bold text-slate-900">{{ rec.cantidadPendiente ?? '-' }}</span> / {{ rec.cantidadRecetada ?? '-' }}
                    </td>
                    <td class="px-4 py-3 text-center font-mono text-xs">{{ rec.stockDisponible ?? '-' }}</td>
                    <td class="px-4 py-3">
                      <span :class="estadoRecetaBadge(rec.idEstadoReceta)" class="px-2 py-0.5 rounded-full text-xs font-semibold">
                        {{ rec.estadoDetalle || rec.estadoReceta }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <button
                        v-if="rec.idMedicamento && (rec.cantidadPendiente || 0) > 0"
                        @click="seleccionarParaDispensar(rec)"
                        class="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-medium"
                      >
                        Cargar
                      </button>
                      <span v-else class="text-xs text-slate-400">-</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Inventario de Medicamentos -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h2 class="font-semibold text-slate-800 text-sm">Inventario de Farmacia (TBL_STOCK_FARMACIA)</h2>
                <p class="text-xs text-slate-400">Control de existencias y reabastecimiento</p>
              </div>
              <span class="text-xs font-semibold text-slate-500">{{ medicamentos.length }} medicamentos</span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-slate-600">
                <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th class="px-4 py-3">Medicamento</th>
                    <th class="px-4 py-3">Presentación</th>
                    <th class="px-4 py-3 text-center">Stock</th>
                    <th class="px-4 py-3 text-center">Mínimo</th>
                    <th class="px-4 py-3 text-right">Reabastecer</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="med in medicamentos" :key="med.idMedicamento" class="hover:bg-slate-50/80">
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-800 text-xs">{{ med.nombre }}</div>
                      <div class="text-[11px] text-slate-400">{{ med.categoria }}</div>
                    </td>
                    <td class="px-4 py-3 text-xs text-slate-600">{{ med.presentacion }}</td>
                    <td class="px-4 py-3 text-center">
                      <span
                        class="font-mono font-bold px-2 py-0.5 rounded text-xs"
                        :class="med.bajoStock ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'"
                      >
                        {{ med.stockDisponible }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-center font-mono text-xs text-slate-500">{{ med.stockMinimo }}</td>
                    <td class="px-4 py-3 text-right">
                      <button
                        @click="abrirRestock(med)"
                        class="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-100 text-xs font-medium text-slate-700"
                      >
                        + Ingresar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Reabastecer -->
      <div v-if="restockModal.abierto" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
        <div class="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden border border-slate-200">
          <div class="bg-emerald-700 px-6 py-4 text-white flex justify-between items-center">
            <h3 class="font-bold text-sm">Reabastecer Stock</h3>
            <button @click="restockModal.abierto = false" class="text-white/80 hover:text-white">✕</button>
          </div>
          <form @submit.prevent="confirmarRestock" class="p-6 space-y-4">
            <p class="text-xs text-slate-600">Medicamento: <strong>{{ restockModal.nombre }}</strong></p>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Unidades a ingresar *</label>
              <input v-model.number="restockModal.cantidad" type="number" min="1" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" @click="restockModal.abierto = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import { userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const esPaciente = computed(() => userRole.value === 'PACIENTE')

const recetas = ref([])
const medicamentos = ref([])
const alertasStock = ref([])
const selectedKey = ref('')
const maxPendiente = ref(null)
const stockItemSeleccionado = ref(null)
const cargando = ref(false)
const dispensando = ref(false)

const itemsDispensables = computed(() =>
  recetas.value.filter((r) => r.idMedicamento && (r.cantidadPendiente || 0) > 0)
)

const form = reactive({
  idReceta: '',
  idMedicamento: '',
  cantidad: 1
})

const restockModal = reactive({
  abierto: false,
  idMedicamento: null,
  nombre: '',
  cantidad: 50
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

onMounted(async () => {
  await cargarDatos()
})

async function cargarDatos() {
  cargando.value = true
  try {
    if (esPaciente.value) {
      const res = await api.get('/farmacia/mis-recetas')
      recetas.value = res.data || []
    } else {
      const [resRec, resMed, resAlert] = await Promise.all([
        api.get('/farmacia/recetas-pendientes'),
        api.get('/farmacia/medicamentos'),
        api.get('/auditoria/alertas-stock')
      ])
      recetas.value = resRec.data || []
      medicamentos.value = resMed.data || []
      alertasStock.value = resAlert.data || []
    }
  } catch (err) {
    handleError(err, 'Error al cargar datos de farmacia')
  } finally {
    cargando.value = false
  }
}

function onItemSelected() {
  const [idRec, idMed] = selectedKey.value.split('-').map(Number)
  const rec = recetas.value.find((r) => r.idReceta === idRec && r.idMedicamento === idMed)
  if (rec) {
    seleccionarParaDispensar(rec, false)
  }
}

function seleccionarParaDispensar(rec, mostrarAviso = true) {
  selectedKey.value = `${rec.idReceta}-${rec.idMedicamento}`
  form.idReceta = rec.idReceta
  form.idMedicamento = rec.idMedicamento
  maxPendiente.value = rec.cantidadPendiente || rec.cantidadRecetada || 1
  stockItemSeleccionado.value = rec.stockDisponible ?? '-'
  form.cantidad = maxPendiente.value
  if (mostrarAviso) {
    showAlert('info', 'Receta Cargada', `Receta #${rec.idReceta} (${rec.nombreMedicamento}) lista para dispensar.`)
  }
}

async function dispensar() {
  dispensando.value = true
  alert.visible = false
  try {
    const res = await api.post('/farmacia/dispensar', {
      idReceta: Number(form.idReceta),
      idMedicamento: Number(form.idMedicamento),
      cantidad: Number(form.cantidad)
    })
    showAlert('success', 'Dispensación Exitosa', res.data.mensaje)
    selectedKey.value = ''
    form.idReceta = ''
    form.idMedicamento = ''
    form.cantidad = 1
    maxPendiente.value = null
    await cargarDatos()
  } catch (err) {
    handleError(err, 'Error en dispensación')
  } finally {
    dispensando.value = false
  }
}

function abrirRestock(med) {
  restockModal.idMedicamento = med.idMedicamento
  restockModal.nombre = med.nombre
  restockModal.cantidad = 50
  restockModal.abierto = true
}

async function confirmarRestock() {
  try {
    const res = await api.post('/farmacia/stock/reabastecer', {
      idMedicamento: restockModal.idMedicamento,
      cantidad: Number(restockModal.cantidad)
    })
    restockModal.abierto = false
    showAlert('success', 'Stock Reabastecido', res.data.mensaje)
    await cargarDatos()
  } catch (err) {
    handleError(err, 'Error al reabastecer inventario')
  }
}

function estadoRecetaBadge(idEstado) {
  switch (idEstado) {
    case 601: return 'bg-amber-100 text-amber-800'
    case 602: return 'bg-blue-100 text-blue-800'
    case 603: return 'bg-emerald-100 text-emerald-800'
    case 604: return 'bg-rose-100 text-rose-800'
    default: return 'bg-slate-100 text-slate-700'
  }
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
