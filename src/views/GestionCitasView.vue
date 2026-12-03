<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Context Header Module (Stitch) -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
      <div class="space-y-1.5">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 text-[11px] font-bold uppercase tracking-wider">
            <span class="w-1.5 h-1.5 rounded-full bg-clinical-600"></span>
            Atención Clínica • Módulo Operativo
          </span>
          <span class="text-slate-300 text-xs">•</span>
          <span class="text-xs text-slate-500 font-medium">Servidor Oracle Synced</span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">{{ tituloVista }}</h1>
        <p class="text-sm text-slate-600 max-w-2xl">{{ subtituloVista }}</p>
      </div>

      <!-- Header Actions -->
      <div class="flex items-center gap-3 flex-wrap shrink-0">
        <RouterLink
          v-if="puedeVerAgendas"
          to="/agendas"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 font-semibold text-sm shadow-card transition-all"
        >
          <CalendarDays class="w-4 h-4 text-sapphire-700" aria-hidden="true" />
          <span>Agendas médicas</span>
        </RouterLink>

        <button
          v-if="esAdmin"
          type="button"
          @click="mostrarModalMasiva = true"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100 font-semibold text-sm shadow-card transition-all"
        >
          <CalendarX2 class="w-4 h-4" aria-hidden="true" />
          <span>Cancelación masiva</span>
        </button>

        <RouterLink
          v-if="puedeReservar"
          to="/agendar"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 text-white font-semibold text-sm shadow-md shadow-sapphire-600/20 transition-all active:scale-[0.99]"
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

    <div
      v-if="citaParaReagendar && puedeReservar"
      class="rounded-xl p-4 border border-sapphire-200 bg-sapphire-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card"
    >
      <div class="text-sm text-sapphire-950">
        <span class="font-bold">¿Deseas reagendar ahora?</span>
        <span class="text-slate-700 ml-1">
          Paciente <strong>{{ citaParaReagendar.nombrePaciente }}</strong> · Especialidad <strong>{{ citaParaReagendar.especialidad }}</strong>
        </span>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <RouterLink
          :to="reagendarRoute(citaParaReagendar)"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sapphire-700 hover:bg-sapphire-800 text-white text-xs font-semibold transition-colors"
        >
          <CalendarPlus class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reagendar cita</span>
        </RouterLink>
        <button
          type="button"
          @click="citaParaReagendar = null"
          class="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
        >
          Omitir
        </button>
      </div>
    </div>

    <!-- KPI Quick Metrics Row (4 Stitch Bento Cards) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Card 1: Total Citas -->
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden group hover:border-sapphire-200 transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Citas</span>
          <span class="p-2 rounded-xl bg-sapphire-50 text-sapphire-700">
            <CalendarCheck2 class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-3">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span v-else class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">{{ citas.length }}</span>
          <span class="text-xs text-sapphire-700 font-semibold flex items-center gap-1 bg-sapphire-50 px-2 py-0.5 rounded-full tabular-nums">
            {{ kpis.hoy }} hoy
          </span>
        </div>
        <div class="mt-3 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span class="text-sapphire-700 font-semibold">{{ kpis.confirmadas }} Conf.</span>
          <span>•</span>
          <span class="text-amber-600 font-semibold">{{ kpis.programadas }} Prog.</span>
          <span>•</span>
          <span class="text-rose-600 font-semibold">{{ kpis.noAsistio }} No asistió</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sapphire-700 to-clinical-600"></div>
      </div>

      <!-- Card 2: Confirmación / Atención -->
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden group hover:border-clinical-200 transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Citas Activas / Atendidas</span>
          <span class="p-2 rounded-xl bg-clinical-50 text-clinical-700">
            <PieChart class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-3">
          <div v-if="cargando" class="h-8 w-14 rounded-lg bg-slate-200/70 animate-pulse"></div>
          <span v-else class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">{{ kpis.tasaEfectividad }}%</span>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 font-bold">
            {{ kpis.atendidas }} atendidas
          </span>
        </div>
        <div class="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div class="bg-gradient-to-r from-sapphire-600 to-clinical-600 h-full rounded-full transition-all duration-500" :style="{ width: kpis.tasaEfectividad + '%' }"></div>
        </div>
        <div class="mt-2 text-right text-xs text-slate-500 tabular-nums">
          {{ kpis.activas }} activas de {{ citas.length }} totales
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-clinical-600"></div>
      </div>

      <!-- Card 3: Duración Estándar -->
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden group hover:border-sapphire-200 transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Duración Consulta</span>
          <span class="p-2 rounded-xl bg-sapphire-50 text-sapphire-700">
            <Clock class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-4 flex items-baseline gap-2">
          <span class="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">90</span>
          <span class="text-base font-semibold text-slate-500">min</span>
        </div>
        <div class="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Franja estándar PL/SQL</span>
          <span class="text-emerald-700 font-semibold">Sincronizado</span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-sapphire-600"></div>
      </div>

      <!-- Card 4: Próximo en Espera / Siguiente Turno -->
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between relative overflow-hidden group hover:border-sapphire-200 transition-all">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Siguiente Turno</span>
          <span class="p-2 rounded-xl bg-rose-50 text-rose-600">
            <Stethoscope class="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
        <div class="mt-3" v-if="siguienteTurno">
          <div class="text-sm font-bold text-slate-900 truncate">
            Cita #{{ siguienteTurno.idCita }} • {{ siguienteTurno.nombreMedico }}
          </div>
          <p class="text-xs text-slate-500 truncate mt-0.5">
            Paciente: {{ siguienteTurno.nombrePaciente }}
          </p>
        </div>
        <div class="mt-3" v-else>
          <div class="text-sm font-bold text-slate-700">Sin turnos pendientes</div>
          <p class="text-xs text-slate-400 mt-0.5">Agenda al día</p>
        </div>
        <div class="mt-3 flex items-center justify-between">
          <span
            class="text-[11px] px-2.5 py-0.5 rounded-full border font-bold"
            :class="siguienteTurno
              ? 'bg-sapphire-50 text-sapphire-700 border-sapphire-200/70 animate-pulse'
              : 'bg-slate-100 text-slate-500 border-slate-200'"
          >
            {{ siguienteTurno ? siguienteTurno.estado : 'En espera' }}
          </span>
          <span v-if="siguienteTurno" class="text-xs font-semibold text-slate-600 font-mono tabular-nums">
            {{ formatearHora(siguienteTurno.fechaHoraInicio) }}
          </span>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-sapphire-500"></div>
      </div>
    </section>

    <!-- Filter and Control Bar (Stitch) -->
    <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <div class="relative flex-1">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          v-model="busquedaTexto"
          type="text"
          aria-label="Buscar citas"
          placeholder="Buscar por paciente, documento, médico o código de cita (#637)..."
          class="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-800 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/15 transition-all"
        />
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <div class="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl">
          <span class="text-[11px] text-slate-500 uppercase font-bold">Estado:</span>
          <select
            id="filtro-estado-citas"
            v-model="filtroEstado"
            @change="cargarCitas"
            class="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer border-0 p-0 pr-2"
          >
            <option value="">Todos los estados</option>
            <option v-for="est in estadosCita" :key="est.idParametro" :value="est.idParametro">
              {{ est.valor }}
            </option>
          </select>
        </div>

        <input
          v-model="filtroFecha"
          type="date"
          aria-label="Filtrar por fecha"
          class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 text-sm focus:outline-none focus:border-sapphire-600 cursor-pointer tabular-nums"
        />

        <button
          v-if="filtroFecha || filtroEstado || busquedaTexto"
          type="button"
          @click="limpiarFiltros"
          class="px-2.5 py-2 rounded-xl text-xs font-semibold text-sapphire-700 hover:bg-sapphire-50 transition-colors"
        >
          Limpiar
        </button>

        <button
          type="button"
          @click="cargarCitas"
          :disabled="cargando"
          title="Sincronizar base de datos"
          class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-sapphire-50 hover:border-sapphire-200 text-sapphire-700 transition-all flex items-center justify-center"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- High Fidelity Clinical Table Card -->
    <div class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 text-xs uppercase tracking-wider">
              <th class="py-3.5 px-5 font-bold">Cita</th>
              <th class="py-3.5 px-4 font-bold">Paciente</th>
              <th class="py-3.5 px-4 font-bold">Médico / Especialidad</th>
              <th class="py-3.5 px-4 font-bold">Fecha y Horario</th>
              <th class="py-3.5 px-4 font-bold">Estado</th>
              <th class="py-3.5 px-5 font-bold text-right">Acciones</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-sm">
            <TableSkeleton v-if="cargando" :rows="6" :cols="6" />

            <tr v-else-if="citasFiltradas.length === 0">
              <td colspan="6">
                <EmptyState
                  :icon="ClipboardList"
                  title="No hay citas para mostrar"
                  description="No se encontraron citas con los filtros actuales."
                >
                  <template v-if="puedeReservar" #action>
                    <RouterLink to="/agendar" class="btn-primary py-2">
                      <CalendarPlus class="w-4 h-4" aria-hidden="true" />
                      <span>Agendar nueva cita</span>
                    </RouterLink>
                  </template>
                </EmptyState>
              </td>
            </tr>

            <tr
              v-for="cita in citasPaginadas"
              :key="cita.idCita"
              class="hover:bg-slate-50/80 transition-colors group"
            >
              <td class="py-4 px-5 font-mono font-bold text-sapphire-700 whitespace-nowrap tabular-nums">
                #{{ cita.idCita }}
              </td>
              <td class="py-4 px-4">
                <div class="font-semibold text-slate-900">{{ cita.nombrePaciente }}</div>
                <div v-if="cita.documentoPaciente" class="text-xs text-slate-500 tabular-nums">
                  {{ cita.documentoPaciente }}
                </div>
              </td>
              <td class="py-4 px-4">
                <div class="font-semibold text-slate-800">{{ cita.nombreMedico }}</div>
                <div class="text-xs text-clinical-600 font-medium">{{ cita.especialidad }}</div>
              </td>
              <td class="py-4 px-4 whitespace-nowrap tabular-nums">
                <div class="text-slate-800 font-medium">{{ formatearFecha(cita.fechaHoraInicio) }}</div>
                <div class="text-xs text-slate-500 font-mono">
                  {{ formatearHora(cita.fechaHoraInicio) }} - {{ formatearHora(cita.fechaHoraFin) }}
                </div>
              </td>
              <td class="py-4 px-4 whitespace-nowrap">
                <StatusBadge :code="cita.idEstado" :label="cita.estado" />
              </td>
              <td class="py-4 px-5 text-right whitespace-nowrap">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    v-if="cita.idEstado === 501 && puedeConfirmarOCancelar"
                    type="button"
                    @click="confirmarCita(cita.idCita)"
                    :disabled="procesandoId === cita.idCita"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    <Check class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Confirmar</span>
                  </button>

                  <button
                    v-if="(cita.idEstado === 501 || cita.idEstado === 502) && puedeAtender"
                    type="button"
                    @click="irAAtender(cita)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sapphire-700 hover:bg-sapphire-800 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Stethoscope class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Atender</span>
                  </button>

                  <button
                    v-if="(cita.idEstado === 501 || cita.idEstado === 502) && puedeMarcarNoAsistio"
                    type="button"
                    @click="solicitarNoAsistio(cita)"
                    :disabled="procesandoId === cita.idCita"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200/70 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition-all disabled:opacity-50"
                    title="Marcar inasistencia"
                  >
                    <UserX class="w-3.5 h-3.5" aria-hidden="true" />
                    <span class="hidden xl:inline">No asistió</span>
                  </button>

                  <button
                    v-if="(cita.idEstado === 501 || cita.idEstado === 502) && puedeConfirmarOCancelar"
                    type="button"
                    @click="solicitarCancelacionIndividual(cita)"
                    :disabled="procesandoId === cita.idCita"
                    class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-all disabled:opacity-50"
                    title="Cancelar cita"
                    aria-label="Cancelar cita"
                  >
                    <X class="w-4 h-4" aria-hidden="true" />
                  </button>

                  <RouterLink
                    v-if="cita.idEstado === 503 && puedeVerHistoria"
                    :to="{ path: '/historias', query: { q: String(cita.idCita) } }"
                    class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all"
                  >
                    Ver historia
                  </RouterLink>

                  <RouterLink
                    v-if="(cita.idEstado === 504 || cita.idEstado === 505) && puedeReservar"
                    :to="reagendarRoute(cita)"
                    class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all"
                  >
                    Reagendar
                  </RouterLink>

                  <button
                    type="button"
                    @click="citaDetalle = cita"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
                    title="Ver detalle de cita"
                    aria-label="Ver detalle de cita"
                  >
                    <Eye class="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-6 py-4 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
        <div>
          Mostrando <span class="font-bold text-slate-900">{{ rangoInicio }}</span> a
          <span class="font-bold text-slate-900">{{ rangoFin }}</span> de
          <span class="font-bold text-slate-900">{{ citasFiltradas.length }}</span> citas filtradas
          <span v-if="citasFiltradas.length !== citas.length">({{ citas.length }} totales)</span>
        </div>

        <div v-if="totalPaginas > 1" class="flex items-center gap-1.5">
          <button
            type="button"
            @click="paginaActual = Math.max(1, paginaActual - 1)"
            :disabled="paginaActual === 1"
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs shadow-card hover:bg-slate-50 disabled:opacity-40"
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
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs shadow-card hover:bg-slate-50 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Doctor Availability Indicator Strip (Stitch) -->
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
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-[11px] px-2.5 py-1 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/70 font-bold tabular-nums">
          {{ medicosActivosCount }} Especialistas activos
        </span>
      </div>
    </div>

    <!-- Modal: Cita Detail -->
    <Teleport to="body">
      <div
        v-if="citaDetalle"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        @keydown.esc="citaDetalle = null"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-md w-full overflow-hidden border border-slate-200">
          <div class="px-6 py-4 border-b border-slate-100 bg-sapphire-50/60 flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-sapphire-700">Detalle de turno</span>
              <h3 class="font-heading font-bold text-base text-slate-900">Cita médica #{{ citaDetalle.idCita }}</h3>
            </div>
            <button
              type="button"
              @click="citaDetalle = null"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-6 space-y-3 text-sm">
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Paciente</span>
              <span class="font-semibold text-slate-900 text-right">{{ citaDetalle.nombrePaciente }}</span>
            </div>
            <div v-if="citaDetalle.documentoPaciente" class="flex justify-between gap-4">
              <span class="text-slate-500">Identificación</span>
              <span class="font-mono text-slate-800">{{ citaDetalle.documentoPaciente }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Médico</span>
              <span class="font-semibold text-slate-900 text-right">{{ citaDetalle.nombreMedico }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Especialidad</span>
              <span class="text-clinical-700 font-medium text-right">{{ citaDetalle.especialidad }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Fecha</span>
              <span class="font-mono text-slate-800">{{ formatearFecha(citaDetalle.fechaHoraInicio) }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Horario</span>
              <span class="font-mono text-slate-800">{{ formatearHora(citaDetalle.fechaHoraInicio) }} - {{ formatearHora(citaDetalle.fechaHoraFin) }}</span>
            </div>
            <div class="flex justify-between items-center gap-4 pt-2 border-t border-slate-100">
              <span class="text-slate-500">Estado</span>
              <StatusBadge :code="citaDetalle.idEstado" :label="citaDetalle.estado" />
            </div>
          </div>
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button type="button" @click="citaDetalle = null" class="btn-secondary py-2">Cerrar</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Modal Cancelación Masiva (Administrador) -->
    <Teleport to="body">
      <div
        v-if="mostrarModalMasiva && esAdmin"
        class="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-masiva-title"
        @keydown.esc="mostrarModalMasiva = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-lg w-full overflow-hidden border border-slate-200 overscroll-contain">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-rose-50/70">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertTriangle class="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-masiva-title" class="font-heading font-bold text-base text-slate-900">
                  Cancelación Masiva de Agenda
                </h3>
                <p class="text-xs text-slate-500">Cierre completo de jornada médica</p>
              </div>
            </div>
            <button
              type="button"
              @click="mostrarModalMasiva = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5"
              aria-label="Cerrar modal"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="solicitarCancelacionMasiva" class="p-6 space-y-4">
            <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
              Esta acción cancela todas las citas programadas o confirmadas del médico seleccionado en la fecha indicada y libera sus bloques de agenda.
            </p>

            <div>
              <label for="masiva-medico" class="label-clinical">
                Médico afectado <span class="text-rose-600">*</span>
              </label>
              <select
                id="masiva-medico"
                v-model="masivaForm.idMedico"
                required
                class="input-clinical"
              >
                <option value="" disabled>-- Seleccione médico --</option>
                <option v-for="m in medicos" :key="m.idMedico" :value="m.idMedico">
                  Dr(a). {{ m.nombreCompleto }} ({{ m.especialidad }})
                </option>
              </select>
            </div>

            <div>
              <label for="masiva-fecha" class="label-clinical">
                Fecha <span class="text-rose-600">*</span>
              </label>
              <input
                id="masiva-fecha"
                type="date"
                v-model="masivaForm.fecha"
                required
                class="input-clinical tabular-nums"
              />
            </div>

            <div class="border-t border-slate-100 pt-4 flex justify-end gap-2.5">
              <button type="button" @click="mostrarModalMasiva = false" class="btn-secondary">
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="ejecutandoMasiva"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                <span>Confirmar Cancelación Masiva</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Accessible Confirmation Dialog -->
    <ConfirmDialog
      :open="confirmState.open"
      :title="confirmState.title"
      :message="confirmState.message"
      :confirm-label="confirmState.confirmLabel"
      :danger="confirmState.danger"
      :loading="confirmState.loading"
      @confirm="ejecutarConfirmacion"
      @cancel="confirmState.open = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CalendarPlus,
  CalendarDays,
  CalendarCheck2,
  CalendarX2,
  ClipboardList,
  AlertTriangle,
  Search,
  RefreshCw,
  Check,
  UserX,
  X,
  Eye,
  Stethoscope,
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

const route = useRoute()
const router = useRouter()

const esAdmin = computed(() => userRole.value === 'ADMINISTRADOR')
const puedeReservar = computed(() => ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeVerAgendas = computed(() => ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeConfirmarOCancelar = computed(() => ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeMarcarNoAsistio = computed(() => ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'].includes(userRole.value))
const puedeAtender = computed(() => ['MEDICO', 'ADMINISTRADOR'].includes(userRole.value))
const puedeVerHistoria = computed(() => ['MEDICO', 'ADMINISTRADOR', 'PACIENTE'].includes(userRole.value))

const tituloVista = computed(() => {
  if (userRole.value === 'PACIENTE') return 'Mis citas médicas'
  if (userRole.value === 'MEDICO') return 'Mi agenda de citas'
  return 'Gestión de Citas y Agendas'
})

const subtituloVista = computed(() => {
  if (userRole.value === 'PACIENTE') return 'Consulta, confirma o cancela tus citas médicas programadas en tiempo real.'
  if (userRole.value === 'MEDICO') return 'Visualiza tus consultas asignadas, registra atención clínica o marca inasistencias.'
  return 'Control de citas activas, confirmación de turnos clínicos y cancelación programada.'
})

const citas = ref([])
const estadosCita = ref([])
const medicos = ref([])
const filtroEstado = ref('')
const filtroFecha = ref('')
const busquedaTexto = ref(String(route.query.q || ''))
const paginaActual = ref(1)
const tamanoPagina = 10
const citaDetalle = ref(null)

watch(
  () => route.query.q,
  (val) => {
    if (val !== undefined) {
      busquedaTexto.value = String(val || '')
      paginaActual.value = 1
    }
  }
)

watch([busquedaTexto, filtroFecha, filtroEstado], () => {
  paginaActual.value = 1
})

const cargando = ref(false)
const procesandoId = ref(null)
const citaParaReagendar = ref(null)
const mostrarModalMasiva = ref(false)
const ejecutandoMasiva = ref(false)

const masivaForm = reactive({
  idMedico: '',
  fecha: new Date().toISOString().slice(0, 10)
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
  title: '',
  message: '',
  confirmLabel: 'Confirmar',
  danger: false,
  loading: false,
  action: null
})

const kpis = computed(() => {
  const hoyStr = new Date().toISOString().slice(0, 10)
  let hoy = 0
  let programadas = 0
  let confirmadas = 0
  let atendidas = 0
  let noAsistio = 0

  for (const c of citas.value) {
    if (String(c.fechaHoraInicio || '').startsWith(hoyStr)) hoy++
    if (c.idEstado === 501) programadas++
    else if (c.idEstado === 502) confirmadas++
    else if (c.idEstado === 503) atendidas++
    else if (c.idEstado === 505) noAsistio++
  }

  const total = citas.value.length || 1
  const activas = programadas + confirmadas
  const tasaEfectividad = Math.round(((atendidas + confirmadas) / total) * 100)
  return { hoy, programadas, confirmadas, atendidas, noAsistio, activas, tasaEfectividad }
})

const siguienteTurno = computed(() => {
  return citas.value.find((c) => c.idEstado === 502 || c.idEstado === 501) || null
})

const citasFiltradas = computed(() => {
  let list = citas.value
  if (filtroFecha.value) {
    list = list.filter((c) => String(c.fechaHoraInicio || '').startsWith(filtroFecha.value))
  }
  if (busquedaTexto.value) {
    const q = busquedaTexto.value.toLowerCase()
    list = list.filter(
      (c) =>
        (c.nombrePaciente && c.nombrePaciente.toLowerCase().includes(q)) ||
        (c.documentoPaciente && c.documentoPaciente.toLowerCase().includes(q)) ||
        (c.nombreMedico && c.nombreMedico.toLowerCase().includes(q)) ||
        (c.especialidad && c.especialidad.toLowerCase().includes(q)) ||
        String(c.idCita).includes(q)
    )
  }
  return list
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(citasFiltradas.value.length / tamanoPagina)))
const citasPaginadas = computed(() => {
  const ini = (paginaActual.value - 1) * tamanoPagina
  return citasFiltradas.value.slice(ini, ini + tamanoPagina)
})
const rangoInicio = computed(() => (citasFiltradas.value.length === 0 ? 0 : (paginaActual.value - 1) * tamanoPagina + 1))
const rangoFin = computed(() => Math.min(paginaActual.value * tamanoPagina, citasFiltradas.value.length))

const medicosGuardia = computed(() => {
  const names = new Set()
  if (medicos.value.length > 0) {
    medicos.value.slice(0, 3).forEach((m) => names.add(`Dr(a). ${m.nombreCompleto}`))
  } else {
    citas.value.forEach((c) => {
      if (names.size < 3 && c.nombreMedico) names.add(c.nombreMedico)
    })
  }
  return Array.from(names)
})

const medicosActivosCount = computed(() => {
  if (medicos.value.length > 0) return medicos.value.length
  return new Set(citas.value.map((c) => c.nombreMedico).filter(Boolean)).size
})

onMounted(async () => {
  const reqs = [cargarEstados(), cargarCitas()]
  if (esAdmin.value || userRole.value === 'RECEPCIONISTA') reqs.push(cargarMedicos())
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
    handleError(err, 'Error al cargar las citas')
  } finally {
    cargando.value = false
  }
}

function limpiarFiltros() {
  filtroEstado.value = ''
  filtroFecha.value = ''
  busquedaTexto.value = ''
  cargarCitas()
}

function reagendarRoute(cita) {
  return {
    path: '/agendar',
    query: {
      idPaciente: cita?.idPaciente ? String(cita.idPaciente) : undefined,
      especialidad: cita?.especialidad || undefined
    }
  }
}

function irAAtender(cita) {
  router.push({ path: '/historias', query: { idCita: String(cita.idCita) } })
}

async function confirmarCita(idCita) {
  procesandoId.value = idCita
  try {
    const res = await api.put(`/citas/${idCita}/confirmar`)
    showAlert('success', 'Cita confirmada', res.data.mensaje)
    await cargarCitas()
  } catch (err) {
    handleError(err, 'No se pudo confirmar la cita')
  } finally {
    procesandoId.value = null
  }
}

function solicitarNoAsistio(cita) {
  confirmState.title = 'Registrar inasistencia'
  confirmState.message = `¿Confirmas que el paciente ${cita.nombrePaciente} no asistió a la cita #${cita.idCita}?`
  confirmState.confirmLabel = 'Marcar como no asistió'
  confirmState.danger = false
  confirmState.action = async () => {
    procesandoId.value = cita.idCita
    try {
      const res = await api.put(`/citas/${cita.idCita}/no-asistio`)
      showAlert('success', 'Estado actualizado', res.data.mensaje)
      citaParaReagendar.value = puedeReservar.value ? cita : null
      await cargarCitas()
    } catch (err) {
      handleError(err, 'No se pudo actualizar el estado')
    } finally {
      procesandoId.value = null
    }
  }
  confirmState.open = true
}

function solicitarCancelacionIndividual(cita) {
  confirmState.title = 'Cancelar cita médica'
  confirmState.message = `¿Seguro que deseas cancelar la cita #${cita.idCita} de ${cita.nombrePaciente}? El horario volverá a quedar disponible.`
  confirmState.confirmLabel = 'Sí, cancelar cita'
  confirmState.danger = true
  confirmState.action = async () => {
    procesandoId.value = cita.idCita
    try {
      const res = await api.put(`/citas/${cita.idCita}/cancelar`)
      showAlert('success', 'Cita cancelada', res.data.mensaje)
      await cargarCitas()
    } catch (err) {
      handleError(err, 'No se pudo cancelar la cita')
    } finally {
      procesandoId.value = null
    }
  }
  confirmState.open = true
}

function solicitarCancelacionMasiva() {
  confirmState.title = 'Confirmar cancelación masiva'
  confirmState.message = `Se cancelarán todas las citas activas del médico seleccionado para el ${masivaForm.fecha}. Esta operación no se puede deshacer.`
  confirmState.confirmLabel = 'Confirmar cancelación masiva'
  confirmState.danger = true
  confirmState.action = async () => {
    ejecutandoMasiva.value = true
    try {
      const res = await api.post('/citas/cancelacion-masiva', masivaForm)
      showAlert('success', 'Cancelación masiva completada', res.data.mensaje)
      mostrarModalMasiva.value = false
      await cargarCitas()
    } catch (err) {
      handleError(err, 'Error en la cancelación masiva')
    } finally {
      ejecutandoMasiva.value = false
    }
  }
  confirmState.open = true
}

async function ejecutarConfirmacion() {
  if (!confirmState.action) return
  confirmState.loading = true
  try {
    await confirmState.action()
  } finally {
    confirmState.loading = false
    confirmState.open = false
    confirmState.action = null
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
    showAlert('error', defaultTitle, mensaje || 'Ocurrió un error al procesar la operación.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
