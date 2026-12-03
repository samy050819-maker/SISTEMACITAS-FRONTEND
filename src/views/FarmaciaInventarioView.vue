<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Header -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1.5 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-[11px] font-bold uppercase tracking-wider">
            Módulo de Farmacia
          </span>
          <span class="text-slate-300">•</span>
          <span class="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Bodega Central Activa
          </span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">
          Medicamentos e Inventario
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Control de existencias disponibles, reposición de lotes y monitoreo de alertas de stock crítico.
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <button
          type="button"
          @click="cargarDatos"
          :disabled="cargando"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:text-sapphire-700 hover:bg-sapphire-50/50 shadow-card transition-all duration-150 active:scale-95 text-xs font-semibold"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          <span>Actualizar inventario</span>
        </button>

        <button
          type="button"
          @click="abrirRestockToolbar"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 text-white shadow-sm shadow-sapphire-800/25 transition-all duration-150 active:scale-95 text-xs font-semibold"
        >
          <PlusSquare class="w-4 h-4" aria-hidden="true" />
          <span>+ Ingreso de lote</span>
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

    <!-- Priority Banner: Stock Crítico (solo si hay medicamentos bajo stock mínimo) -->
    <div
      v-if="medicamentosCriticos.length > 0"
      class="relative overflow-hidden rounded-2xl bg-amber-50/80 border border-amber-200/80 p-5 shadow-card"
    >
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
            <AlertTriangle class="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-sm text-amber-950 font-bold">Alertas activas de stock mínimo</h2>
              <span class="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[11px] font-bold tabular-nums">
                {{ medicamentosCriticos.length }} alertas críticas
              </span>
            </div>
            <p class="text-xs text-amber-900/90 mt-1">
              <span class="font-bold text-rose-700">URGENTE:</span>
              {{ alertaStockPrincipal }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0 self-end md:self-center">
          <button
            type="button"
            @click="abrirRestock(medicamentosCriticos[0])"
            class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            Gestionar reposición
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Strip -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Stock global</p>
          <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
            {{ porcentajeStockOptimo }}% <span class="text-xs text-slate-500 font-normal">óptimo</span>
          </p>
          <span class="text-xs font-medium text-rose-600 flex items-center gap-1 mt-1 tabular-nums">
            <AlertTriangle class="w-3.5 h-3.5" aria-hidden="true" /> {{ medicamentosCriticos.length }} lotes críticos
          </span>
        </div>
        <div class="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
          <Package class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Catálogo activo</p>
          <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
            {{ medicamentos.length }} <span class="text-xs text-slate-500 font-normal">fármacos</span>
          </p>
          <span class="text-xs font-medium text-clinical-600 flex items-center gap-1 mt-1">
            <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" /> Kardex Oracle
          </span>
        </div>
        <div class="w-11 h-11 rounded-xl bg-clinical-50 border border-clinical-100 flex items-center justify-center text-clinical-600">
          <Pill class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Alertas de reposición</p>
          <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
            {{ medicamentosCriticos.length }} <span class="text-xs text-slate-500 font-normal">bajo mínimo</span>
          </p>
          <span class="text-xs font-medium text-amber-700 flex items-center gap-1 mt-1">
            <AlertTriangle class="w-3.5 h-3.5" aria-hidden="true" /> Monitoreo continuo
          </span>
        </div>
        <div class="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700">
          <AlertTriangle class="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
    </div>

    <!-- Main 12-col grid: Reposición prioritaria + Tabla de Inventario -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-bold text-slate-900">Reposición prioritaria</h3>
          <AlertTriangle class="w-4 h-4 text-amber-600" aria-hidden="true" />
        </div>
        <div v-if="medicamentosCriticos.length === 0" class="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-xl p-3">
          Todos los medicamentos cumplen con el stock mínimo.
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="m in medicamentosCriticos"
            :key="m.idMedicamento"
            class="p-2.5 rounded-xl bg-rose-50/50 border border-rose-200/60 flex items-center justify-between gap-2"
          >
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-900 truncate">{{ m.nombre }}</p>
              <p class="text-[11px] text-rose-700 tabular-nums">
                Stock: <strong>{{ m.stockDisponible }}</strong> / Mín. {{ m.stockMinimo }}
              </p>
            </div>
            <button
              type="button"
              @click="abrirRestock(m)"
              class="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-semibold shrink-0"
            >
              + Lote
            </button>
          </div>
        </div>
      </div>

      <!-- Inventory Card -->
      <div class="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="font-heading font-bold text-slate-900 text-sm">Inventario de farmacia</h2>
            <p class="text-xs text-slate-500">Control de existencias disponibles y reabastecimiento</p>
          </div>
          <div class="flex items-center gap-2">
            <input
              v-model="busquedaMeds"
              type="text"
              aria-label="Buscar medicamento"
              placeholder="Filtrar medicamento..."
              class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:border-sapphire-600 focus:outline-none"
            />
            <span class="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
              {{ medicamentosFiltrados.length }}
            </span>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50/90 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th class="px-5 py-3.5">Medicamento</th>
                <th class="px-4 py-3.5">Presentación</th>
                <th class="px-4 py-3.5 text-center">Stock actual</th>
                <th class="px-4 py-3.5 text-center">Stock mínimo</th>
                <th class="px-5 py-3.5 text-right">Reabastecer</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <TableSkeleton v-if="cargando" :rows="5" :cols="5" />
              <tr v-else-if="medicamentosFiltrados.length === 0">
                <td colspan="5">
                  <EmptyState
                    :icon="Package"
                    title="Sin medicamentos"
                    description="No hay medicamentos que coincidan con la búsqueda."
                  />
                </td>
              </tr>
              <tr v-for="med in medicamentosPaginados" :key="med.idMedicamento" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-3.5">
                  <div class="font-semibold text-slate-900 text-xs">{{ med.nombre }}</div>
                  <div class="text-[11px] text-slate-500">{{ med.categoria }}</div>
                </td>
                <td class="px-4 py-3.5 text-xs text-slate-600">{{ med.presentacion }}</td>
                <td class="px-4 py-3.5 text-center">
                  <span
                    class="inline-flex items-center gap-1 font-mono font-bold px-2.5 py-0.5 rounded-full text-xs border tabular-nums"
                    :class="med.bajoStock
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'"
                  >
                    <AlertTriangle v-if="med.bajoStock" class="w-3 h-3" aria-hidden="true" />
                    <span>{{ med.stockDisponible }}</span>
                  </span>
                </td>
                <td class="px-4 py-3.5 text-center font-mono text-xs text-slate-500 tabular-nums">{{ med.stockMinimo }}</td>
                <td class="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    @click="abrirRestock(med)"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <Plus class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ingresar</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPaginasMeds > 1" class="px-6 py-3 bg-slate-50/60 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>Página {{ paginaMeds }} de {{ totalPaginasMeds }}</span>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              @click="paginaMeds = Math.max(1, paginaMeds - 1)"
              :disabled="paginaMeds === 1"
              class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              @click="paginaMeds = Math.min(totalPaginasMeds, paginaMeds + 1)"
              :disabled="paginaMeds === totalPaginasMeds"
              class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Restock Medication -->
    <Teleport to="body">
      <div
        v-if="restockModal.abierto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-inv-restock-title"
        @keydown.esc="restockModal.abierto = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-sm w-full overflow-hidden border border-slate-200 overscroll-contain">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
                <Package class="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 id="modal-inv-restock-title" class="font-heading font-bold text-sm text-slate-900">
                Reabastecer inventario
              </h3>
            </div>
            <button
              type="button"
              @click="restockModal.abierto = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="confirmarRestock" class="p-6 space-y-4">
            <div>
              <label for="inv-restock-med" class="label-clinical">
                Medicamento <span class="text-rose-600">*</span>
              </label>
              <select id="inv-restock-med" v-model="restockModal.idMedicamento" required class="input-clinical">
                <option value="" disabled>-- Seleccione medicamento --</option>
                <option v-for="m in medicamentos" :key="m.idMedicamento" :value="m.idMedicamento">
                  {{ m.nombre }} (Stock: {{ m.stockDisponible }})
                </option>
              </select>
            </div>

            <div>
              <label for="inv-restock-cantidad" class="label-clinical">
                Unidades a ingresar <span class="text-rose-600">*</span>
              </label>
              <input
                id="inv-restock-cantidad"
                v-model.number="restockModal.cantidad"
                type="number"
                min="1"
                required
                class="input-clinical tabular-nums"
              />
            </div>

            <div class="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button type="button" @click="restockModal.abierto = false" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" :disabled="guardandoRestock" class="btn-primary">
                <Loader2 v-if="guardandoRestock" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{{ guardandoRestock ? 'Guardando...' : 'Guardar ingreso' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Pill,
  Package,
  AlertTriangle,
  RefreshCw,
  Plus,
  PlusSquare,
  Loader2,
  X,
  ShieldCheck
} from 'lucide-vue-next'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

const medicamentos = ref([])
const cargando = ref(false)
const guardandoRestock = ref(false)
const busquedaMeds = ref('')
const paginaMeds = ref(1)
const tamanoMeds = 8

watch(busquedaMeds, () => {
  paginaMeds.value = 1
})

const medicamentosCriticos = computed(() =>
  medicamentos.value
    .filter((m) => m.bajoStock || Number(m.stockDisponible) < Number(m.stockMinimo))
    .sort((a, b) => Number(a.stockDisponible) - Number(b.stockDisponible))
)

const alertaStockPrincipal = computed(() => {
  const med = medicamentosCriticos.value[0]
  if (!med) return ''
  return `${med.nombre} alcanzó el stock mínimo. Quedan ${med.stockDisponible} unidades (Mínimo: ${med.stockMinimo}).`
})

const porcentajeStockOptimo = computed(() => {
  if (medicamentos.value.length === 0) return '100.0'
  const optimos = medicamentos.value.length - medicamentosCriticos.value.length
  return ((optimos / medicamentos.value.length) * 100).toFixed(1)
})

const medicamentosFiltrados = computed(() => {
  if (!busquedaMeds.value) return medicamentos.value
  const q = busquedaMeds.value.toLowerCase()
  return medicamentos.value.filter(
    (m) =>
      (m.nombre && m.nombre.toLowerCase().includes(q)) ||
      (m.categoria && m.categoria.toLowerCase().includes(q)) ||
      (m.presentacion && m.presentacion.toLowerCase().includes(q))
  )
})

const totalPaginasMeds = computed(() => Math.max(1, Math.ceil(medicamentosFiltrados.value.length / tamanoMeds)))
const medicamentosPaginados = computed(() => {
  const ini = (paginaMeds.value - 1) * tamanoMeds
  return medicamentosFiltrados.value.slice(ini, ini + tamanoMeds)
})

const restockModal = reactive({
  abierto: false,
  idMedicamento: '',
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
    const resMed = await api.get('/farmacia/medicamentos')
    medicamentos.value = resMed.data || []
  } catch (err) {
    handleError(err, 'Error al cargar inventario')
  } finally {
    cargando.value = false
  }
}

function abrirRestock(med) {
  restockModal.idMedicamento = med?.idMedicamento || (medicamentos.value[0]?.idMedicamento ?? '')
  restockModal.cantidad = 50
  restockModal.abierto = true
}

function abrirRestockToolbar() {
  abrirRestock(medicamentosCriticos.value[0] || medicamentos.value[0])
}

async function confirmarRestock() {
  guardandoRestock.value = true
  try {
    const res = await api.post('/farmacia/stock/reabastecer', {
      idMedicamento: Number(restockModal.idMedicamento),
      cantidad: Number(restockModal.cantidad)
    })
    restockModal.abierto = false
    showAlert('success', 'Stock reabastecido', res.data.mensaje)
    await cargarDatos()
  } catch (err) {
    handleError(err, 'Error al reabastecer inventario')
  } finally {
    guardandoRestock.value = false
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
    showAlert('error', defaultTitle, mensaje || 'Ocurrió un error al procesar la operación.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
