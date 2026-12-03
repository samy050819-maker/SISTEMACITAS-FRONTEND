<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Context Header Module (Stitch) -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
      <div class="space-y-1.5">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 text-[11px] font-bold uppercase tracking-wider">
            <span class="w-1.5 h-1.5 rounded-full bg-clinical-600"></span>
            Programación Médica • Módulo Operativo
          </span>
          <span class="text-slate-300 text-xs">•</span>
          <span class="text-xs text-slate-500 font-medium">Servidor Oracle Synced</span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">Agendas médicas</h1>
        <p class="text-sm text-slate-600 max-w-2xl">
          Crea bloques horarios de atención y gestiona la disponibilidad vigente de especialistas en tiempo real.
        </p>
      </div>

      <div class="flex items-center gap-3 flex-wrap shrink-0">
        <RouterLink
          to="/gestion"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 font-semibold text-sm shadow-card transition-all"
        >
          <ClipboardList class="w-4 h-4 text-sapphire-700" aria-hidden="true" />
          <span>Ver citas</span>
        </RouterLink>
        <RouterLink
          v-if="!esMedico"
          to="/agendar"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 text-white font-semibold text-sm shadow-md shadow-sapphire-600/20 transition-all"
        >
          <CalendarPlus class="w-4 h-4" aria-hidden="true" />
          <span>+ Agendar Cita</span>
        </RouterLink>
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

    <!-- KPI Quick Metrics Row (Stitch) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Bloques Registrados</span>
          <span class="p-2 rounded-xl bg-sapphire-50 text-sapphire-700">
            <CalendarDays class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-3">
          <span class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">{{ agendas.length }}</span>
          <span class="text-xs text-sapphire-700 font-semibold bg-sapphire-50 px-2 py-0.5 rounded-full tabular-nums">
            {{ kpis.disponibles }} disponibles
          </span>
        </div>
        <div class="mt-3 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span class="text-clinical-700 font-semibold">{{ kpis.ocupadas }} Ocupadas</span>
          <span>•</span>
          <span class="text-rose-600 font-semibold">{{ kpis.canceladas }} Canceladas</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sapphire-700 to-clinical-600"></div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Disponibilidad</span>
          <span class="p-2 rounded-xl bg-clinical-50 text-clinical-700">
            <PieChart class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-3">
          <span class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">{{ kpis.porcentajeDisponible }}%</span>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 font-bold">
            Activa
          </span>
        </div>
        <div class="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div class="bg-gradient-to-r from-sapphire-600 to-clinical-600 h-full rounded-full transition-all duration-500" :style="{ width: kpis.porcentajeDisponible + '%' }"></div>
        </div>
        <div class="mt-2 text-right text-xs text-slate-500 tabular-nums">
          {{ kpis.disponibles }} de {{ agendas.length }} franjas libres
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-clinical-600"></div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Cupo Estándar</span>
          <span class="p-2 rounded-xl bg-sapphire-50 text-sapphire-700">
            <Clock class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <span class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">90</span>
          <span class="text-base font-semibold text-slate-500">min</span>
        </div>
        <div class="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Duración por consulta</span>
          <span class="text-emerald-700 font-semibold">Óptimo</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-sapphire-600"></div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Próximo Bloque</span>
          <span class="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <CalendarCheck2 class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-3" v-if="proximoBloque">
          <div class="text-sm font-bold text-slate-900 truncate">{{ proximoBloque.nombreMedico }}</div>
          <p class="text-xs text-slate-500 truncate mt-0.5">{{ proximoBloque.especialidad }}</p>
        </div>
        <div class="mt-3" v-else>
          <div class="text-sm font-bold text-slate-700">Sin bloques activos</div>
          <p class="text-xs text-slate-400 mt-0.5">Crea una nueva franja</p>
        </div>
        <div class="mt-3 flex items-center justify-between">
          <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 font-bold">
            {{ proximoBloque ? formatearFecha(proximoBloque.fechaHoraInicio) : 'Pendiente' }}
          </span>
          <span v-if="proximoBloque" class="text-xs font-semibold text-slate-600 font-mono tabular-nums">
            {{ formatearHora(proximoBloque.fechaHoraInicio) }}
          </span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500"></div>
      </div>
    </section>

    <!-- Main 12-col Bento Layout (Stitch) -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- LEFT PANEL: Slot Scheduling & Block Creation (xl:col-span-4) -->
      <section class="xl:col-span-4 space-y-6">
        <div class="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-card space-y-5">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-sapphire-50 text-sapphire-700 border border-sapphire-100 flex items-center justify-center">
                <CalendarPlus class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
              </div>
              <div>
                <h2 class="font-heading text-base font-bold text-slate-900">Programación de Bloque</h2>
                <p class="text-xs text-slate-500">Habilitar nuevas franjas de atención</p>
              </div>
            </div>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 font-mono">
              PL/SQL
            </span>
          </div>

          <form @submit.prevent="crearBloque" class="space-y-4">
            <div v-if="!esMedico">
              <label for="agenda-esp" class="label-clinical">Especialidad Clínica</label>
              <select id="agenda-esp" v-model="filtroEspecialidadForm" class="input-clinical">
                <option value="">Todas las especialidades</option>
                <option v-for="esp in especialidadesDisponibles" :key="esp" :value="esp">
                  {{ esp }}
                </option>
              </select>
            </div>

            <div v-if="!esMedico">
              <label for="agenda-medico" class="label-clinical">
                Médico Especialista <span class="text-rose-600">*</span>
              </label>
              <select
                id="agenda-medico"
                v-model="form.idMedico"
                required
                class="input-clinical"
              >
                <option value="" disabled>-- Seleccione médico --</option>
                <option v-for="m in medicosFormFiltrados" :key="m.idMedico" :value="m.idMedico">
                  Dr(a). {{ m.nombreCompleto }} ({{ m.especialidad }})
                </option>
              </select>
            </div>

            <div>
              <label for="agenda-fecha" class="label-clinical">
                Fecha de Atención <span class="text-rose-600">*</span>
              </label>
              <input
                id="agenda-fecha"
                v-model="form.fecha"
                type="date"
                required
                class="input-clinical tabular-nums"
              />
            </div>

            <!-- Franja Horaria Quick Presets -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-semibold text-slate-700">Franjas Rápidas</label>
                <span class="text-[11px] text-slate-500">Cupos de 90 min</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="preset in FRANJAS_PRESET"
                  :key="preset.label"
                  type="button"
                  @click="aplicarFranja(preset)"
                  :class="form.horaInicio === preset.inicio && form.horaFin === preset.fin
                    ? 'bg-sapphire-50 border-sapphire-600 text-sapphire-800 font-semibold ring-2 ring-sapphire-600/20'
                    : 'bg-slate-50 border-slate-200/80 hover:bg-sapphire-50 hover:border-sapphire-200 text-slate-700 font-medium'"
                  class="px-2.5 py-2 rounded-lg border text-xs text-center transition-all tabular-nums"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="agenda-inicio" class="label-clinical">
                  Hora inicio <span class="text-rose-600">*</span>
                </label>
                <input
                  id="agenda-inicio"
                  v-model="form.horaInicio"
                  type="time"
                  required
                  class="input-clinical tabular-nums"
                />
              </div>
              <div>
                <label for="agenda-fin" class="label-clinical">
                  Hora fin <span class="text-rose-600">*</span>
                </label>
                <input
                  id="agenda-fin"
                  v-model="form.horaFin"
                  type="time"
                  required
                  class="input-clinical tabular-nums"
                />
              </div>
            </div>

            <div class="rounded-xl bg-sapphire-50/70 border border-sapphire-200/80 px-3.5 py-2.5 text-xs text-sapphire-900 flex items-center justify-between">
              <span>Capacidad (90 min / cita)</span>
              <strong class="font-heading font-bold tabular-nums">
                {{ cuposEstimados }} {{ cuposEstimados === 1 ? 'cita' : 'citas' }}
              </strong>
            </div>

            <div
              v-if="duracionMinutos < 90"
              class="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 font-medium"
            >
              El bloque debe durar al menos 1 hora y 30 minutos (90 min) para poder agendar 1 cita.
            </div>

            <button
              type="submit"
              :disabled="guardando || duracionMinutos < 90"
              class="w-full py-3 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-sapphire-600/20 transition-all flex items-center justify-center gap-2"
            >
              <Loader2 v-if="guardando" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <Plus v-else class="w-4 h-4" aria-hidden="true" />
              <span>{{ guardando ? 'Creando bloque...' : 'Guardar Bloque de Atención' }}</span>
            </button>
          </form>
        </div>

        <!-- Reglas de Concurrencia Médica Card (Stitch) -->
        <div class="p-5 rounded-2xl bg-clinical-50/60 border border-clinical-100 shadow-card space-y-3">
          <div class="flex items-center gap-2 text-sapphire-800">
            <ShieldCheck class="w-4 h-4" aria-hidden="true" />
            <span class="text-sm font-bold">Reglas de Concurrencia Médica</span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            Los bloques habilitados validan automáticamente solapamientos en Oracle PL/SQL (<code class="font-mono text-sapphire-700">PKG_CITAS</code>). Un especialista no puede cruzar franjas activas en el mismo horario.
          </p>
          <div class="pt-2 border-t border-clinical-100 flex items-center justify-between text-slate-500 text-xs">
            <span>Duración mínima de franja: 90 min</span>
            <span class="text-clinical-700 font-bold">Validado</span>
          </div>
        </div>
      </section>

      <!-- RIGHT PANEL: Schedule List (xl:col-span-8) -->
      <section class="xl:col-span-8 space-y-4">
        <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <select
              v-if="!esMedico"
              v-model="filtroMedico"
              @change="cargarAgendas"
              aria-label="Filtrar por médico"
              class="input-clinical w-auto min-w-[200px] py-2"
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
              aria-label="Filtrar por fecha"
              class="input-clinical w-auto py-2 tabular-nums"
            />

            <select
              v-model="filtroEstado"
              aria-label="Filtrar por estado"
              class="input-clinical w-auto py-2"
            >
              <option value="">Todos los estados</option>
              <option value="401">Disponible</option>
              <option value="402">Ocupada</option>
              <option value="403">Cancelada</option>
              <option value="404">Vencida</option>
            </select>

            <button
              v-if="filtroFecha || filtroMedico || filtroEstado"
              type="button"
              @click="limpiarFiltros"
              class="text-xs font-semibold text-sapphire-700 hover:text-sapphire-900 hover:underline px-2 py-1"
            >
              Limpiar
            </button>
          </div>

          <button
            type="button"
            @click="cargarAgendas"
            :disabled="cargando"
            class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-sapphire-50 hover:border-sapphire-200 text-sapphire-700 transition-all"
            title="Actualizar agendas"
          >
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          </button>
        </div>

        <div class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 text-xs uppercase tracking-wider">
                  <th class="py-3.5 px-5 font-bold">Bloque</th>
                  <th class="py-3.5 px-4 font-bold">Médico / Especialidad</th>
                  <th class="py-3.5 px-4 font-bold">Fecha y horario</th>
                  <th class="py-3.5 px-4 font-bold">Estado</th>
                  <th class="py-3.5 px-5 font-bold text-right">Acción</th>
                </tr>
              </thead>

              <tbody class="divide-y divide-slate-100 text-sm">
                <TableSkeleton v-if="cargando" :rows="5" :cols="5" />

                <tr v-else-if="agendasFiltradas.length === 0">
                  <td colspan="5">
                    <EmptyState
                      :icon="CalendarDays"
                      title="Sin bloques de agenda"
                      description="No hay bloques registrados para el filtro seleccionado."
                    />
                  </td>
                </tr>

                <tr v-for="ag in agendasPaginadas" :key="ag.idAgenda" class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-4 px-5 font-mono text-xs font-bold text-sapphire-700 tabular-nums">
                    #{{ ag.idAgenda }}
                  </td>
                  <td class="py-4 px-4">
                    <div class="font-semibold text-slate-900">{{ ag.nombreMedico }}</div>
                    <div class="text-xs text-clinical-600 font-medium">{{ ag.especialidad }}</div>
                  </td>
                  <td class="py-4 px-4 tabular-nums">
                    <div class="font-medium text-slate-800">{{ formatearFecha(ag.fechaHoraInicio) }}</div>
                    <div class="text-xs text-slate-500 font-mono">
                      {{ formatearHora(ag.fechaHoraInicio) }} - {{ formatearHora(ag.fechaHoraFin) }}
                    </div>
                  </td>
                  <td class="py-4 px-4">
                    <StatusBadge :code="ag.idEstado" :label="ag.estado" />
                  </td>
                  <td class="py-4 px-5 text-right">
                    <button
                      v-if="ag.idEstado === 401 || ag.idEstado === 402"
                      type="button"
                      @click="solicitarCancelacionBloque(ag)"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors"
                    >
                      <X class="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cancelar</span>
                    </button>
                    <span v-else class="text-xs text-slate-400">Sin acciones</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="px-6 py-4 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
            <span>
              Mostrando <strong class="text-slate-900">{{ rangoInicio }}</strong> a
              <strong class="text-slate-900">{{ rangoFin }}</strong> de
              <strong class="text-slate-900">{{ agendasFiltradas.length }}</strong> bloques
            </span>
            <div v-if="totalPaginas > 1" class="flex items-center gap-1.5">
              <button
                type="button"
                @click="paginaActual = Math.max(1, paginaActual - 1)"
                :disabled="paginaActual === 1"
                class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 disabled:opacity-40"
              >
                Anterior
              </button>
              <span class="px-2.5 py-1 rounded-lg bg-sapphire-700 text-white font-bold text-xs">
                {{ paginaActual }} / {{ totalPaginas }}
              </span>
              <button
                type="button"
                @click="paginaActual = Math.min(totalPaginas, paginaActual + 1)"
                :disabled="paginaActual === totalPaginas"
                class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>

        <!-- Guardia Médica Activa Strip -->
        <div
          v-if="medicosGuardia.length > 0"
          class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3">
            <div class="w-2.5 h-2.5 rounded-full bg-clinical-600 animate-ping shrink-0"></div>
            <div>
              <span class="text-xs font-bold text-slate-900">Guardia Médica Activa:</span>
              <span class="text-xs text-slate-600 ml-1">{{ medicosGuardia.join(' • ') }}</span>
            </div>
          </div>
          <span class="text-[11px] px-2.5 py-1 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 font-bold tabular-nums shrink-0">
            {{ kpis.disponibles }} bloques disponibles
          </span>
        </div>
      </section>
    </div>

    <ConfirmDialog
      :open="confirmState.open"
      title="Cancelar bloque de agenda"
      :message="confirmState.message"
      confirm-label="Sí, cancelar bloque"
      :danger="true"
      :loading="confirmState.loading"
      @confirm="ejecutarCancelacionBloque"
      @cancel="confirmState.open = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  CalendarPlus,
  CalendarDays,
  CalendarCheck2,
  ClipboardList,
  Plus,
  RefreshCw,
  Loader2,
  X,
  ShieldCheck,
  Clock,
  PieChart
} from 'lucide-vue-next'
import api from '../services/api'
import { userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'
import StatusBadge from '../components/StatusBadge.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const FRANJAS_PRESET = [
  { label: 'Mañana (07:00 - 11:30)', inicio: '07:00', fin: '11:30' },
  { label: 'Media M. (08:00 - 12:30)', inicio: '08:00', fin: '12:30' },
  { label: 'Tarde (14:00 - 18:30)', inicio: '14:00', fin: '18:30' },
  { label: 'Completa (08:00 - 17:00)', inicio: '08:00', fin: '17:00' }
]

const esMedico = computed(() => userRole.value === 'MEDICO')

const agendas = ref([])
const medicos = ref([])
const filtroEspecialidadForm = ref('')
const filtroMedico = ref('')
const filtroFecha = ref('')
const filtroEstado = ref('')
const cargando = ref(false)
const guardando = ref(false)
const paginaActual = ref(1)
const tamanoPagina = 8

const form = reactive({
  idMedico: '',
  fecha: new Date().toISOString().slice(0, 10),
  horaInicio: '08:00',
  horaFin: '12:30'
})

const especialidadesDisponibles = computed(() => {
  const set = new Set(medicos.value.map((m) => m.especialidad).filter(Boolean))
  return Array.from(set).sort()
})

const medicosFormFiltrados = computed(() => {
  if (!filtroEspecialidadForm.value) return medicos.value
  return medicos.value.filter((m) => m.especialidad === filtroEspecialidadForm.value)
})

watch(filtroEspecialidadForm, () => {
  if (form.idMedico && !medicosFormFiltrados.value.some((m) => m.idMedico === form.idMedico)) {
    form.idMedico = ''
  }
})

watch([filtroEstado, filtroMedico, filtroFecha], () => {
  paginaActual.value = 1
})

function aplicarFranja(preset) {
  form.horaInicio = preset.inicio
  form.horaFin = preset.fin
}

const duracionMinutos = computed(() => {
  if (!form.horaInicio || !form.horaFin) return 0
  const [h1, m1] = form.horaInicio.split(':').map(Number)
  const [h2, m2] = form.horaFin.split(':').map(Number)
  return (h2 * 60 + m2) - (h1 * 60 + m1)
})

const cuposEstimados = computed(() => {
  return duracionMinutos.value >= 90 ? Math.floor(duracionMinutos.value / 90) : 0
})

const kpis = computed(() => {
  let disponibles = 0
  let ocupadas = 0
  let canceladas = 0
  for (const ag of agendas.value) {
    if (ag.idEstado === 401) disponibles++
    else if (ag.idEstado === 402) ocupadas++
    else if (ag.idEstado === 403) canceladas++
  }
  const total = agendas.value.length || 1
  const porcentajeDisponible = Math.round((disponibles / total) * 100)
  return { disponibles, ocupadas, canceladas, porcentajeDisponible }
})

const proximoBloque = computed(() => agendas.value.find((ag) => ag.idEstado === 401) || null)

const agendasFiltradas = computed(() => {
  if (!filtroEstado.value) return agendas.value
  return agendas.value.filter((ag) => String(ag.idEstado) === String(filtroEstado.value))
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(agendasFiltradas.value.length / tamanoPagina)))
const agendasPaginadas = computed(() => {
  const ini = (paginaActual.value - 1) * tamanoPagina
  return agendasFiltradas.value.slice(ini, ini + tamanoPagina)
})
const rangoInicio = computed(() => (agendasFiltradas.value.length === 0 ? 0 : (paginaActual.value - 1) * tamanoPagina + 1))
const rangoFin = computed(() => Math.min(paginaActual.value * tamanoPagina, agendasFiltradas.value.length))

const medicosGuardia = computed(() => {
  const names = new Set()
  agendas.value
    .filter((a) => a.idEstado === 401)
    .forEach((a) => {
      if (names.size < 3 && a.nombreMedico) names.add(a.nombreMedico)
    })
  return Array.from(names)
})

const alert = reactive({
  visible: false,
  type: 'info',
  title: '',
  message: '',
  oracleCode: null
})

const confirmState = reactive({
  open: false,
  idAgenda: null,
  message: '',
  loading: false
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
  if (duracionMinutos.value < 90) {
    showAlert('error', 'Horario insuficiente', 'La duración mínima del bloque debe ser de 90 minutos (1 hora y 30 minutos) para completar al menos una cita.')
    return
  }
  guardando.value = true
  alert.visible = false
  try {
    const payload = {
      idMedico: esMedico.value ? null : Number(form.idMedico),
      fechaHoraInicio: `${form.fecha}T${form.horaInicio}:00`,
      fechaHoraFin: `${form.fecha}T${form.horaFin}:00`
    }
    const res = await api.post('/agendas', payload)
    showAlert('success', 'Bloque creado', `${res.data.mensaje} (#${res.data.idAgenda})`)
    await cargarAgendas()
  } catch (err) {
    handleError(err, 'No se pudo crear el bloque de agenda')
  } finally {
    guardando.value = false
  }
}

function solicitarCancelacionBloque(ag) {
  confirmState.idAgenda = ag.idAgenda
  confirmState.message = `¿Seguro que deseas cancelar el bloque #${ag.idAgenda} de ${ag.nombreMedico} (${formatearFecha(ag.fechaHoraInicio)})?`
  confirmState.open = true
}

async function ejecutarCancelacionBloque() {
  if (!confirmState.idAgenda) return
  confirmState.loading = true
  try {
    const res = await api.put(`/agendas/${confirmState.idAgenda}/cancelar`)
    showAlert('success', 'Bloque cancelado', res.data.mensaje)
    confirmState.open = false
    await cargarAgendas()
  } catch (err) {
    confirmState.open = false
    handleError(err, 'No se pudo cancelar el bloque')
  } finally {
    confirmState.loading = false
    confirmState.idAgenda = null
  }
}

function limpiarFiltros() {
  filtroMedico.value = ''
  filtroFecha.value = ''
  filtroEstado.value = ''
  cargarAgendas()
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
    showAlert('error', defaultTitle, mensaje || 'Ocurrió un error al procesar la solicitud.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
