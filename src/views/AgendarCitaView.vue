<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Context Header Module (Stitch) -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
      <div class="space-y-1.5">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 text-[11px] font-bold uppercase tracking-wider">
            <span class="w-1.5 h-1.5 rounded-full bg-clinical-600"></span>
            Atención Clínica • Reserva de Turnos
          </span>
          <span class="text-slate-300 text-xs">•</span>
          <span class="text-xs text-slate-500 font-medium">Servidor Oracle Synced</span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">Agendar nueva cita</h1>
        <p class="text-sm text-slate-600 max-w-2xl">
          Elige especialidad, profesional, fecha y una franja horaria disponible en tiempo real.
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <RouterLink to="/gestion" class="btn-secondary">
          <ClipboardList class="w-4 h-4 text-sapphire-700" aria-hidden="true" />
          <span>{{ esPaciente ? 'Mis citas' : 'Ver citas' }}</span>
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

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Main Booking Form -->
      <form @submit.prevent="reservarCita" class="lg:col-span-8 card-clinical overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
              <CalendarPlus class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
            </div>
            <div>
              <h2 class="font-heading text-sm font-bold text-slate-900">Datos de la reserva</h2>
              <p class="text-xs text-slate-500">Completa los campos para consultar cupos libres</p>
            </div>
          </div>
        </div>

        <div class="p-6 space-y-6">
          <!-- Step 1: Patient & Specialty -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label for="agendar-paciente" class="label-clinical">
                1. Paciente <span class="text-rose-600">*</span>
              </label>
              <div
                v-if="esPaciente"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 font-medium flex items-center gap-2"
              >
                <User class="w-4 h-4 text-sapphire-600 shrink-0" aria-hidden="true" />
                <span class="truncate">{{ currentUser?.nombreCompleto }}</span>
                <span v-if="currentUser?.numeroDocumento" class="text-xs text-slate-500 tabular-nums shrink-0">
                  · Doc. {{ currentUser.numeroDocumento }}
                </span>
              </div>
              <div v-else class="space-y-2">
                <div class="relative">
                  <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    v-model="busquedaPaciente"
                    type="text"
                    aria-label="Buscar paciente por nombre, documento, correo o teléfono"
                    placeholder="Buscar por nombre, documento, correo, teléfono o ID..."
                    class="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-sapphire-600 focus:outline-none"
                  />
                </div>
                <select
                  id="agendar-paciente"
                  v-model="form.idPaciente"
                  required
                  class="input-clinical"
                >
                  <option value="" disabled>
                    {{ pacientesFiltrados.length ? '-- Seleccione un paciente --' : '-- Sin coincidencias --' }}
                  </option>
                  <option v-for="pac in pacientesFiltrados" :key="pac.idPaciente" :value="pac.idPaciente">
                    {{ pac.nombreCompleto }} (Doc: {{ pac.documento || pac.idPaciente }})
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label for="agendar-especialidad" class="label-clinical">
                2. Especialidad
                <span class="font-normal text-slate-400">(opcional)</span>
              </label>
              <div class="space-y-2">
                <div class="relative">
                  <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    v-model="busquedaEspecialidad"
                    type="text"
                    aria-label="Buscar especialidad"
                    placeholder="Buscar especialidad por nombre o descripción..."
                    class="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-sapphire-600 focus:outline-none"
                  />
                </div>
                <select
                  id="agendar-especialidad"
                  v-model="filtroEspecialidad"
                  class="input-clinical"
                >
                  <option value="">Todas las especialidades</option>
                  <option v-for="esp in especialidadesFiltradas" :key="esp" :value="esp">
                    {{ esp }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <!-- Step 2: Doctor & Date -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label for="agendar-medico" class="label-clinical">
                3. Médico tratante <span class="text-rose-600">*</span>
              </label>
              <div class="space-y-2">
                <div class="relative">
                  <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    v-model="busquedaMedico"
                    type="text"
                    aria-label="Buscar médico por nombre, especialidad, usuario, correo o teléfono"
                    placeholder="Buscar médico por nombre, especialidad, correo, usuario..."
                    class="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-sapphire-600 focus:outline-none"
                  />
                </div>
                <select
                  id="agendar-medico"
                  v-model="form.idMedico"
                  required
                  @change="consultarHorarios"
                  class="input-clinical"
                >
                  <option value="" disabled>
                    {{ medicosFiltrados.length ? '-- Seleccione un médico --' : '-- Sin médicos disponibles --' }}
                  </option>
                  <option v-for="med in medicosFiltrados" :key="med.idMedico" :value="med.idMedico">
                    Dr(a). {{ med.nombreCompleto }} — {{ med.especialidad }}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label for="agendar-fecha" class="label-clinical">
                4. Fecha de la cita <span class="text-rose-600">*</span>
              </label>
              <input
                id="agendar-fecha"
                type="date"
                v-model="form.fecha"
                required
                @change="consultarHorarios"
                class="input-clinical tabular-nums"
              />
            </div>
          </div>

          <!-- Step 3: Interactive Time Slots -->
          <div class="border-t border-slate-100 pt-6">
            <div class="flex items-center justify-between gap-2 mb-3">
              <div>
                <span class="label-clinical mb-0">
                  5. Franja horaria disponible (90 min) <span class="text-rose-600">*</span>
                </span>
                <p class="text-xs text-slate-500 mt-0.5">
                  Haz clic sobre un horario para seleccionarlo.
                </p>
              </div>
              <span
                v-if="horariosDisponibles.length > 0 && !cargandoHorarios"
                class="text-xs font-semibold text-sapphire-800 bg-sapphire-50 border border-sapphire-200 px-2.5 py-1 rounded-full tabular-nums"
              >
                {{ horariosDisponibles.length }} disponibles
              </span>
            </div>

            <!-- Loading Skeleton -->
            <div v-if="cargandoHorarios" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div
                v-for="n in 6"
                :key="n"
                class="h-14 rounded-xl bg-slate-100 animate-pulse border border-slate-200/60"
              ></div>
            </div>

            <!-- Slot Grid -->
            <div v-else-if="horariosDisponibles.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                v-for="horario in horariosDisponibles"
                :key="horario.fechaHoraInicio"
                type="button"
                @click="horarioSeleccionado = horario"
                :aria-pressed="isSelectedSlot(horario)"
                :class="isSelectedSlot(horario)
                  ? 'border-sapphire-600 bg-sapphire-50 text-sapphire-900 ring-2 ring-sapphire-500/25 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-sapphire-300 hover:bg-sapphire-50/40 text-slate-800'"
                class="p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                    <Clock
                      class="w-3.5 h-3.5 shrink-0"
                      :class="isSelectedSlot(horario) ? 'text-sapphire-600' : 'text-slate-400'"
                      aria-hidden="true"
                    />
                    <span class="truncate">{{ horario.etiquetaDesplegable }}</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    Bloque #{{ horario.idAgenda }}
                  </div>
                </div>

                <span
                  v-if="isSelectedSlot(horario)"
                  class="w-5 h-5 rounded-full bg-sapphire-600 text-white flex items-center justify-center shrink-0"
                >
                  <Check class="w-3 h-3" :stroke-width="2.5" aria-hidden="true" />
                </span>
              </button>
            </div>

            <!-- Empty Slots -->
            <div
              v-else-if="form.idMedico && form.fecha"
              class="p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-sm flex items-start gap-3"
            >
              <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p class="font-semibold">Sin cupos disponibles</p>
                <p class="text-xs text-amber-800 mt-0.5">
                  No se encontraron horarios libres para este médico en la fecha elegida. Prueba con otra fecha u otro profesional.
                </p>
              </div>
            </div>

            <!-- Prompt before selecting doctor & date -->
            <div
              v-else
              class="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-slate-500 text-sm flex items-center gap-3"
            >
              <Calendar class="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>Selecciona un médico y una fecha para ver las franjas horarias libres.</span>
            </div>
          </div>

          <div class="border-t border-slate-100 pt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 lg:hidden">
            <button type="button" @click="limpiarFormulario" class="btn-secondary">
              Limpiar
            </button>
            <button
              type="submit"
              :disabled="!puedeConfirmar || guardando"
              class="btn-primary px-6"
            >
              <Loader2 v-if="guardando" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{{ guardando ? 'Reservando...' : 'Confirmar reserva' }}</span>
            </button>
          </div>
        </div>
      </form>

      <!-- Sticky Summary Card + Concurrency Rules -->
      <aside class="lg:col-span-4 space-y-5 sticky top-24">
        <div class="card-clinical p-6 space-y-5">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-sapphire-700">
            Resumen
          </span>
          <h2 class="font-heading text-base font-bold text-slate-900 mt-0.5">
            Detalle de tu cita
          </h2>
        </div>

        <dl class="space-y-3.5 text-sm border-y border-slate-100 py-4">
          <div class="flex items-start justify-between gap-3">
            <dt class="text-xs text-slate-500 flex items-center gap-1.5">
              <User class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Paciente
            </dt>
            <dd class="font-medium text-slate-900 text-right truncate max-w-[190px]">
              {{ nombrePacienteResumen || 'Sin seleccionar' }}
            </dd>
          </div>

          <div class="flex items-start justify-between gap-3">
            <dt class="text-xs text-slate-500 flex items-center gap-1.5">
              <Stethoscope class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Profesional
            </dt>
            <dd class="font-medium text-slate-900 text-right">
              <span v-if="medicoSeleccionado" class="block">Dr(a). {{ medicoSeleccionado.nombreCompleto }}</span>
              <span v-if="medicoSeleccionado" class="block text-xs text-slate-500">{{ medicoSeleccionado.especialidad }}</span>
              <span v-else class="text-slate-400 font-normal">Sin seleccionar</span>
            </dd>
          </div>

          <div class="flex items-center justify-between gap-3">
            <dt class="text-xs text-slate-500 flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Fecha
            </dt>
            <dd class="font-medium text-slate-900 tabular-nums">
              {{ form.fecha || 'Sin fecha' }}
            </dd>
          </div>

          <div class="flex items-center justify-between gap-3">
            <dt class="text-xs text-slate-500 flex items-center gap-1.5">
              <Clock class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Horario
            </dt>
            <dd class="font-semibold tabular-nums" :class="horarioSeleccionado ? 'text-sapphire-700' : 'text-slate-400 font-normal'">
              {{ horarioSeleccionado ? horarioSeleccionado.etiquetaDesplegable : 'Sin elegir' }}
            </dd>
          </div>
        </dl>

        <div class="hidden lg:flex flex-col gap-2.5">
          <button
            type="button"
            @click="reservarCita"
            :disabled="!puedeConfirmar || guardando"
            class="btn-primary w-full py-3"
          >
            <Loader2 v-if="guardando" class="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>{{ guardando ? 'Reservando cita...' : 'Confirmar reserva' }}</span>
          </button>

          <button type="button" @click="limpiarFormulario" class="btn-secondary w-full">
            Limpiar formulario
          </button>
        </div>
        </div>

        <div class="p-5 rounded-2xl bg-clinical-50/60 border border-clinical-100 shadow-card space-y-2.5">
          <div class="flex items-center gap-2 text-sapphire-800">
            <ShieldCheck class="w-4 h-4" aria-hidden="true" />
            <span class="text-sm font-bold">Reglas de Concurrencia Médica</span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            Los turnos agendados validan automáticamente disponibilidad de agenda y evitan cruces horarios en Oracle PL/SQL (<code class="font-mono text-sapphire-700">PKG_CITAS</code>).
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  CalendarPlus,
  ClipboardList,
  User,
  Stethoscope,
  Calendar,
  Clock,
  Check,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Search
} from 'lucide-vue-next'
import api from '../services/api'
import { currentUser, userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const route = useRoute()
const esPaciente = computed(() => userRole.value === 'PACIENTE')

const pacientes = ref([])
const medicos = ref([])
const especialidadesCatalogo = ref([])
const filtroEspecialidad = ref('')
const busquedaPaciente = ref('')
const busquedaEspecialidad = ref('')
const busquedaMedico = ref('')
const horariosDisponibles = ref([])
const horarioSeleccionado = ref(null)
const cargandoHorarios = ref(false)
const guardando = ref(false)

const form = reactive({
  idPaciente: '',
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

const pacientesFiltrados = computed(() => {
  const q = busquedaPaciente.value.trim().toLowerCase()
  if (!q) return pacientes.value
  return pacientes.value.filter(
    (p) =>
      (p.nombreCompleto && p.nombreCompleto.toLowerCase().includes(q)) ||
      (p.documento && p.documento.toLowerCase().includes(q)) ||
      (p.correo && p.correo.toLowerCase().includes(q)) ||
      (p.telefono && p.telefono.toLowerCase().includes(q)) ||
      String(p.idPaciente).includes(q)
  )
})

const especialidadesDisponibles = computed(() => {
  const set = new Set(medicos.value.map((m) => m.especialidad).filter(Boolean))
  return Array.from(set).sort()
})

const especialidadesFiltradas = computed(() => {
  const q = busquedaEspecialidad.value.trim().toLowerCase()
  if (!q) return especialidadesDisponibles.value
  return especialidadesDisponibles.value.filter((nombre) => {
    if (nombre.toLowerCase().includes(q)) return true
    const cat = especialidadesCatalogo.value.find((e) => e.nombre === nombre)
    return Boolean(
      cat &&
      ((cat.descripcion && cat.descripcion.toLowerCase().includes(q)) ||
        String(cat.idEspecialidad).includes(q))
    )
  })
})

const medicosFiltrados = computed(() => {
  let list = medicos.value
  if (filtroEspecialidad.value) {
    list = list.filter((m) => m.especialidad === filtroEspecialidad.value)
  }
  const q = busquedaMedico.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (m) =>
      (m.nombreCompleto && m.nombreCompleto.toLowerCase().includes(q)) ||
      (m.especialidad && m.especialidad.toLowerCase().includes(q)) ||
      (m.usuario && m.usuario.toLowerCase().includes(q)) ||
      (m.correo && m.correo.toLowerCase().includes(q)) ||
      (m.telefono && m.telefono.toLowerCase().includes(q)) ||
      String(m.idMedico).includes(q)
  )
})

function aplicarPrefillDesdeQuery() {
  if (!esPaciente.value && route.query.idPaciente) {
    const idNum = Number(route.query.idPaciente)
    if (!Number.isNaN(idNum) && pacientes.value.some((p) => p.idPaciente === idNum)) {
      form.idPaciente = idNum
    }
  }
  if (route.query.especialidad) {
    const esp = String(route.query.especialidad)
    if (especialidadesDisponibles.value.includes(esp)) {
      filtroEspecialidad.value = esp
    }
  }
}

watch(
  () => route.query,
  () => {
    aplicarPrefillDesdeQuery()
  },
  { deep: true }
)

watch(filtroEspecialidad, () => {
  if (form.idMedico && !medicosFiltrados.value.some((m) => String(m.idMedico) === String(form.idMedico))) {
    form.idMedico = ''
    horarioSeleccionado.value = null
    horariosDisponibles.value = []
  }
})

const medicoSeleccionado = computed(() =>
  medicos.value.find((m) => String(m.idMedico) === String(form.idMedico)) || null
)

const nombrePacienteResumen = computed(() => {
  if (esPaciente.value) return currentUser.value?.nombreCompleto || ''
  const pac = pacientes.value.find((p) => String(p.idPaciente) === String(form.idPaciente))
  return pac ? pac.nombreCompleto : ''
})

const puedeConfirmar = computed(() => {
  const hasPaciente = esPaciente.value ? Boolean(currentUser.value?.idPerfil) : Boolean(form.idPaciente)
  return Boolean(hasPaciente && form.idMedico && form.fecha && horarioSeleccionado.value)
})

function isSelectedSlot(horario) {
  return horarioSeleccionado.value?.fechaHoraInicio === horario.fechaHoraInicio
}

onMounted(async () => {
  try {
    const reqs = [api.get('/medicos'), api.get('/medicos/especialidades')]
    if (!esPaciente.value) {
      reqs.push(api.get('/pacientes'))
    }
    const [resMed, resEsp, resPac] = await Promise.all(reqs)
    medicos.value = resMed.data || []
    especialidadesCatalogo.value = resEsp.data || []
    if (resPac) {
      pacientes.value = resPac.data || []
    }
    if (esPaciente.value && currentUser.value?.idPerfil) {
      form.idPaciente = currentUser.value.idPerfil
    }
    aplicarPrefillDesdeQuery()
  } catch (err) {
    showAlert('error', 'Error de conexión', err.response?.data?.mensaje || 'No se pudieron cargar los datos iniciales.')
  }
})

async function consultarHorarios() {
  horarioSeleccionado.value = null
  horariosDisponibles.value = []
  if (!form.idMedico || !form.fecha) return

  cargandoHorarios.value = true
  try {
    const res = await api.get('/citas/horarios-disponibles', {
      params: { idMedico: form.idMedico, fecha: form.fecha, duracionMin: 90 }
    })
    horariosDisponibles.value = res.data || []
  } catch (err) {
    handleError(err, 'No pudimos consultar los horarios')
  } finally {
    cargandoHorarios.value = false
  }
}

async function reservarCita() {
  if (!puedeConfirmar.value) return

  guardando.value = true
  alert.visible = false
  try {
    const payload = {
      idPaciente: esPaciente.value ? currentUser.value?.idPerfil : form.idPaciente,
      idMedico: form.idMedico,
      fechaHoraInicio: horarioSeleccionado.value.fechaHoraInicio,
      fechaHoraFin: horarioSeleccionado.value.fechaHoraFin
    }
    const res = await api.post('/citas/reservar', payload)
    showAlert('success', 'Cita reservada correctamente', res.data.mensaje || 'Tu cita médica quedó programada.')
    await consultarHorarios()
  } catch (err) {
    handleError(err, 'No se pudo reservar la cita')
  } finally {
    guardando.value = false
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
    showAlert(err.response.status === 409 ? 'error' : 'warning', defaultTitle, mensaje || 'Ocurrió un error al procesar la solicitud.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message || 'Error de conexión con el servidor.')
  }
}

function limpiarFormulario() {
  if (!esPaciente.value) form.idPaciente = ''
  filtroEspecialidad.value = ''
  busquedaPaciente.value = ''
  busquedaEspecialidad.value = ''
  busquedaMedico.value = ''
  form.idMedico = ''
  horarioSeleccionado.value = null
  horariosDisponibles.value = []
  alert.visible = false
}
</script>
