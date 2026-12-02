<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Module Top Header Section (Stitch) -->
    <section class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1.5 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-[11px] uppercase tracking-wider font-semibold">
            <Stethoscope class="w-3.5 h-3.5" aria-hidden="true" />
            Registro Médico Electrónico
          </span>
          <span class="text-slate-300">•</span>
          <span class="text-[11px] font-medium text-slate-500">Oracle Health Care Suite v2.0</span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">
          {{ esPaciente ? 'Mi historia clínica' : 'Historias Clínicas y Registro Médico' }}
        </h1>
        <p class="text-sm text-slate-600 mt-0.5">
          {{ esPaciente
            ? 'Consulta tus diagnósticos médicos, notas de evolución e incapacidades emitidas.'
            : 'Consulta diagnósticos, evoluciones médicas, prescripción digital y emisión de incapacidades.' }}
        </p>
      </div>

      <!-- Quick Action Controls (Sin botón Exportar) -->
      <div class="flex items-center gap-3 flex-wrap shrink-0">
        <button
          type="button"
          @click="cargarTodo"
          :disabled="cargando"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-sapphire-700 font-semibold text-sm shadow-card hover:bg-slate-50 transition-all duration-150"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          <span>Actualizar</span>
        </button>

        <button
          v-if="puedeEscribir"
          type="button"
          @click="mostrarFormulario = !mostrarFormulario"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 text-white font-semibold text-sm shadow-md shadow-sapphire-700/20 transition-all duration-150"
        >
          <PlusCircle class="w-4 h-4" aria-hidden="true" />
          <span>{{ mostrarFormulario ? 'Ocultar formulario' : '+ Registrar Consulta' }}</span>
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

    <!-- Bento Summary Metric Row (Stitch) -->
    <section class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <!-- Stat 1: Consultas registradas -->
      <div class="bg-white border border-slate-200/80 rounded-xl p-5 shadow-card relative overflow-hidden flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Consultas registradas</span>
          <div class="w-8 h-8 rounded-lg bg-sapphire-50 border border-sapphire-100 flex items-center justify-center text-sapphire-700">
            <CalendarCheck2 class="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-3">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl text-slate-900 font-bold tabular-nums">{{ historias.length }}</span>
            <span class="inline-flex items-center text-xs text-clinical-600 font-semibold tabular-nums">
              {{ consultasHoy }} hoy
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">100% sincronizadas en Oracle DB</p>
        </div>
        <div class="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div class="bg-sapphire-700 h-full rounded-full" style="width: 100%;"></div>
        </div>
      </div>

      <!-- Stat 2: Incapacidades vigentes -->
      <div class="bg-white border border-slate-200/80 rounded-xl p-5 shadow-card relative overflow-hidden flex flex-col justify-between">
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Incapacidades</span>
          <div class="w-8 h-8 rounded-lg bg-clinical-50 border border-clinical-100 flex items-center justify-center text-clinical-600">
            <CalendarOff class="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
        <div class="mt-3">
          <div class="flex items-baseline gap-2">
            <span class="font-heading text-3xl text-slate-900 font-bold tabular-nums">{{ incapacidades.length }}</span>
            <span class="text-xs text-slate-600 font-medium tabular-nums">prom. {{ promedioDiasIncapacidad }} días</span>
          </div>
          <p class="text-xs text-slate-500 mt-1">Emitidas con trazabilidad médica</p>
        </div>
        <div class="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            class="bg-clinical-600 h-full rounded-full transition-all"
            :style="{ width: Math.min(100, Math.max(15, incapacidades.length * 6)) + '%' }"
          ></div>
        </div>
      </div>

      <!-- Stat 3: Top Patologías / Diagnósticos Frecuentes -->
      <div class="bg-white border border-slate-200/80 rounded-xl p-5 shadow-card relative overflow-hidden flex flex-col justify-between md:col-span-1 lg:col-span-2">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Diagnósticos Frecuentes</span>
          <span class="text-xs text-sapphire-700 font-semibold">Análisis clínico</span>
        </div>

        <div v-if="topDiagnosticos.length === 0" class="text-xs text-slate-400 py-3">
          Sin diagnósticos registrados para calcular frecuencia.
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div
            v-for="(diag, idx) in topDiagnosticos"
            :key="diag.nombre"
            class="bg-slate-50/80 border border-slate-200/70 rounded-lg p-2.5"
          >
            <div class="flex items-center justify-between">
              <span
                class="text-[11px] font-bold"
                :class="idx === 0 ? 'text-sapphire-700' : idx === 1 ? 'text-clinical-600' : 'text-sapphire-600'"
              >
                #{{ idx + 1 }}
              </span>
              <span class="text-xs text-slate-600 font-bold tabular-nums">{{ diag.porcentaje }}%</span>
            </div>
            <p class="text-xs text-slate-800 font-medium truncate mt-0.5" :title="diag.nombre">{{ diag.nombre }}</p>
            <div class="w-full bg-slate-200/70 h-1 rounded-full mt-2 overflow-hidden">
              <div
                class="h-full rounded-full"
                :class="idx === 0 ? 'bg-sapphire-700' : idx === 1 ? 'bg-clinical-600' : 'bg-sapphire-500'"
                :style="{ width: diag.porcentaje + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Collapsible Register Consultation Form (Doctor / Admin) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="mostrarFormulario && puedeEscribir" class="card-clinical overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
              <Stethoscope class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
            </div>
            <div>
              <h2 class="font-heading font-bold text-sm text-slate-900">Nueva consulta médica</h2>
              <p class="text-xs text-slate-500">Disponible para citas programadas o confirmadas</p>
            </div>
          </div>
          <span class="text-xs font-semibold text-sapphire-800 bg-sapphire-50 border border-sapphire-200 px-2.5 py-1 rounded-full tabular-nums">
            {{ citasAtendibles.length }} citas por atender
          </span>
        </div>

        <form @submit.prevent="guardarConsulta" class="p-6 space-y-5">
          <div>
            <label for="hist-cita" class="label-clinical">
              1. Cita médica <span class="text-rose-600">*</span>
            </label>
            <select id="hist-cita" v-model="form.idCita" required class="input-clinical">
              <option value="" disabled>-- Seleccione una cita pendiente de atención --</option>
              <option v-for="c in citasAtendibles" :key="c.idCita" :value="c.idCita">
                Cita #{{ c.idCita }} — {{ c.nombrePaciente }} — {{ formatearFecha(c.fechaHoraInicio) }} ({{ c.estado }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label for="hist-diagnostico" class="label-clinical">
                2. Diagnóstico médico <span class="text-rose-600">*</span>
              </label>
              <textarea
                id="hist-diagnostico"
                v-model="form.diagnostico"
                required
                rows="3"
                placeholder="Describe el diagnóstico clínico principal..."
                class="input-clinical"
              ></textarea>
            </div>

            <div>
              <label for="hist-notas" class="label-clinical">
                3. Notas de evolución y plan
              </label>
              <textarea
                id="hist-notas"
                v-model="form.notas"
                rows="3"
                placeholder="Indicaciones médicas, recomendaciones y seguimiento..."
                class="input-clinical"
              ></textarea>
            </div>
          </div>

          <div class="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button type="button" @click="mostrarFormulario = false" class="btn-secondary">
              Cancelar
            </button>
            <button type="submit" :disabled="guardando" class="btn-primary px-6">
              <Loader2 v-if="guardando" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{{ guardando ? 'Guardando...' : 'Guardar consulta' }}</span>
            </button>
          </div>
        </form>
      </div>
    </Transition>

    <!-- Primary Tab Navigator (Stitch) -->
    <div class="flex items-center justify-between border-b border-slate-200">
      <div class="flex items-center gap-8 -mb-[1px]">
        <button
          type="button"
          @click="tab = 'historias'"
          class="group flex items-center gap-2.5 py-3 px-1 border-b-2 text-sm transition-all"
          :class="tab === 'historias'
            ? 'border-sapphire-700 text-sapphire-800 font-bold'
            : 'border-transparent text-slate-500 hover:text-slate-800 font-medium'"
        >
          <FileText class="w-4 h-4" aria-hidden="true" />
          <span>Historias clínicas</span>
          <span
            class="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
            :class="tab === 'historias' ? 'bg-clinical-100 text-clinical-700' : 'bg-slate-100 text-slate-600'"
          >
            {{ historias.length }}
          </span>
        </button>

        <button
          type="button"
          @click="tab = 'incapacidades'"
          class="group flex items-center gap-2.5 py-3 px-1 border-b-2 text-sm transition-all"
          :class="tab === 'incapacidades'
            ? 'border-sapphire-700 text-sapphire-800 font-bold'
            : 'border-transparent text-slate-500 hover:text-slate-800 font-medium'"
        >
          <CalendarOff class="w-4 h-4" aria-hidden="true" />
          <span>Incapacidades</span>
          <span
            class="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
            :class="tab === 'incapacidades' ? 'bg-clinical-100 text-clinical-700' : 'bg-slate-100 text-slate-600'"
          >
            {{ incapacidades.length }}
          </span>
        </button>
      </div>

      <div class="hidden sm:flex items-center gap-2 text-slate-500 text-xs pb-2">
        <span class="w-2 h-2 rounded-full bg-sapphire-600"></span>
        <span>Expedientes actualizados al instante</span>
      </div>
    </div>

    <!-- Smart Filter and Search Bar Container (Stitch) -->
    <div class="bg-white border border-slate-200/80 rounded-xl p-4 shadow-card flex flex-col lg:flex-row items-center justify-between gap-4">
      <div class="relative w-full lg:w-96">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          v-model="busquedaTexto"
          type="text"
          aria-label="Buscar historias clínicas"
          placeholder="Buscar paciente, cédula, diagnóstico o #cita..."
          class="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-800 text-xs focus:bg-white focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 placeholder-slate-400 transition-all focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
        <select
          v-if="tab === 'historias' && medicosUnicos.length > 0"
          v-model="filtroMedico"
          aria-label="Filtrar por médico tratante"
          class="pl-3 pr-8 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 font-medium focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 cursor-pointer"
        >
          <option value="">Todos los médicos tratantes</option>
          <option v-for="m in medicosUnicos" :key="m" :value="m">{{ m }}</option>
        </select>

        <select
          v-if="tab === 'historias' && especialidadesUnicas.length > 0"
          v-model="filtroEspecialidad"
          aria-label="Filtrar por especialidad"
          class="pl-3 pr-8 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 font-medium focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 cursor-pointer"
        >
          <option value="">Todas las especialidades</option>
          <option v-for="esp in especialidadesUnicas" :key="esp" :value="esp">{{ esp }}</option>
        </select>

        <button
          v-if="tab === 'historias'"
          type="button"
          @click="soloHoy = !soloHoy"
          :class="soloHoy
            ? 'bg-sapphire-50 border-sapphire-600 text-sapphire-800 font-semibold'
            : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 font-medium'"
          class="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition-colors"
        >
          <Calendar class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ soloHoy ? 'Viendo: Hoy' : 'Todas las fechas' }}</span>
        </button>

        <button
          v-if="busquedaTexto || filtroMedico || filtroEspecialidad || soloHoy"
          type="button"
          @click="limpiarFiltros"
          title="Restablecer filtros"
          class="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <FilterX class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Clinical Histories Table (Stitch) -->
    <div v-if="tab === 'historias'" class="bg-white border border-slate-200/80 rounded-xl shadow-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 text-[11px] uppercase tracking-wider">
              <th class="py-3.5 px-6 font-semibold">Registro &amp; Cita</th>
              <th class="py-3.5 px-6 font-semibold">Paciente</th>
              <th class="py-3.5 px-6 font-semibold">Médico Tratante</th>
              <th class="py-3.5 px-6 font-semibold">Fecha Cita</th>
              <th class="py-3.5 px-6 font-semibold min-w-[200px]">Diagnóstico</th>
              <th class="py-3.5 px-6 font-semibold min-w-[280px]">Evolución / Notas Médicas</th>
              <th v-if="puedeEscribir" class="py-3.5 px-6 font-semibold text-right">Acciones</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200/80 text-xs text-slate-800">
            <TableSkeleton v-if="cargando" :rows="5" :cols="puedeEscribir ? 7 : 6" />

            <tr v-else-if="historiasFiltradas.length === 0">
              <td :colspan="puedeEscribir ? 7 : 6">
                <EmptyState
                  :icon="FileText"
                  title="Sin historias clínicas"
                  description="No se encontraron registros clínicos con los criterios seleccionados."
                />
              </td>
            </tr>

            <tr
              v-for="(hist, idx) in historiasPaginadas"
              :key="hist.idHistoria"
              class="hover:bg-sapphire-50/30 transition-colors group"
            >
              <td class="py-4 px-6 align-top whitespace-nowrap">
                <div class="flex flex-col">
                  <span class="text-sm font-bold text-sapphire-700 font-mono tabular-nums">#{{ hist.idHistoria }}</span>
                  <span class="text-[11px] text-slate-500 mt-0.5 tabular-nums">Cita #{{ hist.idCita }}</span>
                  <span class="inline-flex items-center gap-1 mt-1 text-[10px] text-clinical-600 font-semibold">
                    <span class="w-1.5 h-1.5 rounded-full bg-clinical-600"></span> Presencial
                  </span>
                </div>
              </td>

              <td class="py-4 px-6 align-top">
                <div class="flex items-start gap-3">
                  <div
                    :class="idx % 2 === 0 ? 'bg-sapphire-100 text-sapphire-800' : 'bg-clinical-100 text-clinical-800'"
                    class="w-9 h-9 rounded-xl font-bold flex items-center justify-center text-xs shrink-0 mt-0.5"
                  >
                    {{ obtenerIniciales(hist.nombrePaciente) }}
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-bold text-slate-900 leading-tight">{{ hist.nombrePaciente }}</p>
                    <p v-if="hist.documentoPaciente" class="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {{ hist.documentoPaciente }}
                    </p>
                    <p v-if="hist.edadPaciente || hist.generoPaciente" class="text-[11px] text-slate-400 tabular-nums">
                      <span v-if="hist.edadPaciente">{{ hist.edadPaciente }} años</span>
                      <span v-if="hist.edadPaciente && hist.generoPaciente"> • </span>
                      <span v-if="hist.generoPaciente">{{ hist.generoPaciente }}</span>
                    </p>
                  </div>
                </div>
              </td>

              <td class="py-4 px-6 align-top">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-slate-900 leading-tight">{{ hist.nombreMedico }}</p>
                  <p v-if="hist.medicoUsuario" class="text-[11px] text-sapphire-700 font-mono font-medium mt-0.5">
                    @{{ hist.medicoUsuario }}
                  </p>
                  <span v-if="hist.especialidad" class="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                    {{ hist.especialidad }}
                  </span>
                </div>
              </td>

              <td class="py-4 px-6 align-top whitespace-nowrap tabular-nums">
                <div class="flex flex-col">
                  <span class="font-medium text-slate-900">{{ formatearFechaCorta(hist.fechaCita) }}</span>
                  <span class="text-[11px] text-slate-500 mt-0.5">{{ formatearHora(hist.fechaCita) }}</span>
                  <span class="inline-flex items-center gap-1 text-[11px] text-sapphire-700 font-semibold mt-1">
                    <CheckCircle2 class="w-3 h-3" aria-hidden="true" /> Atendida
                  </span>
                </div>
              </td>

              <td class="py-4 px-6 align-top">
                <div class="flex flex-col gap-1.5">
                  <span class="font-semibold text-slate-900 leading-snug">{{ hist.diagnostico }}</span>
                  <div>
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-clinical-50 text-clinical-700 border border-clinical-200/80 font-mono font-bold text-[11px]">
                      HC-{{ hist.idHistoria }}
                    </span>
                  </div>
                </div>
              </td>

              <td class="py-4 px-6 align-top">
                <p class="text-slate-600 leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all">
                  {{ hist.notas || 'Sin notas médicas registradas.' }}
                </p>
              </td>

              <td v-if="puedeEscribir" class="py-4 px-6 align-top text-right whitespace-nowrap">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    @click="abrirModalEditar(hist)"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200/70 text-[11px] font-semibold transition-colors"
                    title="Editar evolución"
                  >
                    <Pencil class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    @click="abrirModalReceta(hist)"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sapphire-50 hover:bg-sapphire-100 text-sapphire-700 border border-sapphire-200/70 text-[11px] font-semibold transition-colors"
                    title="Generar Receta"
                  >
                    <Pill class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Receta</span>
                  </button>
                  <button
                    type="button"
                    @click="abrirModalIncapacidad(hist)"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-clinical-50 hover:bg-clinical-100 text-clinical-700 border border-clinical-200/70 text-[11px] font-semibold transition-colors"
                    title="Emitir incapacidad"
                  >
                    <CalendarOff class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Incapacidad</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="p-4 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 tabular-nums">
        <div>
          Mostrando <span class="font-bold text-slate-900">{{ rangoInicio }} - {{ rangoFin }}</span> de
          <span class="font-bold text-slate-900">{{ historiasFiltradas.length }}</span> historias clínicas electrónicas
        </div>

        <div v-if="totalPaginas > 1" class="flex items-center gap-1.5">
          <button
            type="button"
            @click="paginaActual = Math.max(1, paginaActual - 1)"
            :disabled="paginaActual === 1"
            class="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 bg-white border border-slate-200 disabled:opacity-40 font-semibold"
          >
            Anterior
          </button>
          <span class="px-3 py-1.5 rounded-lg bg-sapphire-700 text-white font-bold">
            {{ paginaActual }} / {{ totalPaginas }}
          </span>
          <button
            type="button"
            @click="paginaActual = Math.min(totalPaginas, paginaActual + 1)"
            :disabled="paginaActual === totalPaginas"
            class="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 bg-white border border-slate-200 disabled:opacity-40 font-semibold"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>

    <!-- Sick Leaves Table -->
    <div v-else class="bg-white border border-slate-200/80 rounded-xl shadow-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 text-[11px] uppercase tracking-wider">
              <th class="py-3.5 px-5 font-semibold">ID</th>
              <th class="py-3.5 px-5 font-semibold">Referencia</th>
              <th class="py-3.5 px-5 font-semibold">Paciente</th>
              <th class="py-3.5 px-5 font-semibold">Médico</th>
              <th class="py-3.5 px-5 font-semibold">Vigencia</th>
              <th class="py-3.5 px-5 font-semibold">Motivo</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100 text-sm text-slate-600">
            <TableSkeleton v-if="cargando" :rows="4" :cols="6" />

            <tr v-else-if="incapacidadesFiltradas.length === 0">
              <td colspan="6">
                <EmptyState
                  :icon="CalendarOff"
                  title="Sin incapacidades registradas"
                  description="No se han emitido incapacidades médicas asociadas a las historias visibles."
                />
              </td>
            </tr>

            <tr v-for="inc in incapacidadesFiltradas" :key="inc.idIncapacidad" class="hover:bg-slate-50/80 transition-colors">
              <td class="px-5 py-4 font-mono text-xs font-bold text-sapphire-700 tabular-nums">
                #{{ inc.idIncapacidad }}
              </td>
              <td class="px-5 py-4 text-xs text-slate-500 tabular-nums">
                Historia #{{ inc.idHistoria }} · Cita #{{ inc.idCita }}
              </td>
              <td class="px-5 py-4 font-semibold text-slate-900">
                {{ inc.nombrePaciente }}
              </td>
              <td class="px-5 py-4 text-slate-700">
                {{ inc.nombreMedico }}
              </td>
              <td class="px-5 py-4">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sapphire-50 text-sapphire-800 border border-sapphire-200/70 font-mono text-xs tabular-nums">
                  {{ inc.fechaInicio }} → {{ inc.fechaFin }}
                </span>
              </td>
              <td class="px-5 py-4 text-xs text-slate-700 max-w-sm leading-relaxed">
                {{ inc.motivo }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Medical Safety & Regulatory Bar (Stitch) -->
    <div class="p-4 rounded-xl bg-white border border-slate-200/80 shadow-card flex flex-col md:flex-row items-center justify-between gap-3 text-slate-500">
      <div class="flex items-center gap-3">
        <ShieldCheck class="w-5 h-5 text-sapphire-700 shrink-0" aria-hidden="true" />
        <div class="text-xs">
          <span class="font-semibold text-slate-900">Privacidad VPD &amp; Trazabilidad PL/SQL:</span> Todas las consultas, modificaciones e incapacidades quedan aisladas por rol mediante <code class="font-mono text-sapphire-700">CLIENT_IDENTIFIER</code> y auditadas por <code class="font-mono text-sapphire-700">TRG_AUDIT_HISTORIA</code>.
        </div>
      </div>
      <div class="flex items-center gap-3 shrink-0 text-[11px]">
        <span class="inline-flex items-center gap-1 text-sapphire-700 font-semibold">
          <Lock class="w-3.5 h-3.5" aria-hidden="true" />
          VPD Activo
        </span>
      </div>
    </div>

    <!-- Modal: Edit Clinical History -->
    <Teleport to="body">
      <div
        v-if="modalEditar.abierto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-edit-hist-title"
        @keydown.esc="modalEditar.abierto = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-lg w-full overflow-hidden border border-slate-200">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
                <Pencil class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-edit-hist-title" class="font-heading font-bold text-sm text-slate-900">
                  Editar historia clínica #{{ modalEditar.idHistoria }}
                </h3>
                <p class="text-[11px] text-slate-500">Las modificaciones quedan registradas en auditoría</p>
              </div>
            </div>
            <button
              type="button"
              @click="modalEditar.abierto = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="guardarEdicion" class="p-6 space-y-4">
            <div>
              <label for="edit-diagnostico" class="label-clinical">
                Diagnóstico <span class="text-rose-600">*</span>
              </label>
              <textarea
                id="edit-diagnostico"
                v-model="modalEditar.diagnostico"
                required
                rows="3"
                class="input-clinical"
              ></textarea>
            </div>
            <div>
              <label for="edit-notas" class="label-clinical">Notas médicas</label>
              <textarea
                id="edit-notas"
                v-model="modalEditar.notas"
                rows="3"
                class="input-clinical"
              ></textarea>
            </div>
            <div class="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button type="button" @click="modalEditar.abierto = false" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" :disabled="guardandoModal" class="btn-primary">
                <Loader2 v-if="guardandoModal" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{{ guardandoModal ? 'Actualizando...' : 'Guardar cambios' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Modal: Prescribe Medication -->
    <Teleport to="body">
      <div
        v-if="modalReceta.abierto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-receta-title"
        @keydown.esc="modalReceta.abierto = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-sapphire-50/70 shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-sapphire-100 text-sapphire-700 flex items-center justify-center">
                <Pill class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-receta-title" class="font-heading font-bold text-sm text-slate-900">
                  Formular receta médica — Historia #{{ modalReceta.idHistoria }}
                </h3>
                <p class="text-[11px] text-slate-500">Agrega los medicamentos y su posología</p>
              </div>
            </div>
            <button
              type="button"
              @click="modalReceta.abierto = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="guardarReceta" class="p-6 space-y-4 overflow-y-auto">
            <div
              v-for="(item, idx) in modalReceta.items"
              :key="idx"
              class="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3"
            >
              <div class="flex justify-between items-center">
                <span class="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Medicamento #{{ idx + 1 }}
                </span>
                <button
                  v-if="modalReceta.items.length > 1"
                  type="button"
                  @click="modalReceta.items.splice(idx, 1)"
                  class="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Quitar</span>
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="sm:col-span-2">
                  <select v-model="item.idMedicamento" required class="input-clinical py-2">
                    <option value="" disabled>-- Seleccione medicamento --</option>
                    <option v-for="m in medicamentos" :key="m.idMedicamento" :value="m.idMedicamento">
                      {{ m.nombre }} ({{ m.presentacion }}) — Stock: {{ m.stockDisponible }}
                    </option>
                  </select>
                </div>
                <div>
                  <input
                    v-model.number="item.cantidad"
                    type="number"
                    min="1"
                    required
                    placeholder="Cant."
                    class="input-clinical py-2 tabular-nums"
                  />
                </div>
              </div>

              <input
                v-model="item.descripcionUso"
                type="text"
                maxlength="200"
                placeholder="Posología e indicaciones (ej. 1 tableta cada 8 horas por 5 días)"
                class="input-clinical py-2"
              />
            </div>

            <button
              type="button"
              @click="modalReceta.items.push({ idMedicamento: '', cantidad: 1, descripcionUso: '' })"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-sapphire-700 hover:text-sapphire-800 hover:underline"
            >
              <Plus class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Agregar otro medicamento</span>
            </button>

            <div class="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button type="button" @click="modalReceta.abierto = false" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" :disabled="guardandoModal" class="btn-primary px-5">
                <Loader2 v-if="guardandoModal" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{{ guardandoModal ? 'Emitiendo...' : 'Emitir receta' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Modal: Issue Sick Leave -->
    <Teleport to="body">
      <div
        v-if="modalIncapacidad.abierto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-incapacidad-title"
        @keydown.esc="modalIncapacidad.abierto = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-lg w-full overflow-hidden border border-slate-200">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-clinical-50/70">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-clinical-100 text-clinical-700 flex items-center justify-center">
                <CalendarOff class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-incapacidad-title" class="font-heading font-bold text-sm text-slate-900">
                  Emitir incapacidad — Historia #{{ modalIncapacidad.idHistoria }}
                </h3>
                <p class="text-[11px] text-slate-500">Define el período de vigencia y motivo médico</p>
              </div>
            </div>
            <button
              type="button"
              @click="modalIncapacidad.abierto = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="guardarIncapacidad" class="p-6 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="inc-inicio" class="label-clinical">
                  Fecha inicio <span class="text-rose-600">*</span>
                </label>
                <input
                  id="inc-inicio"
                  v-model="modalIncapacidad.fechaInicio"
                  type="date"
                  required
                  class="input-clinical tabular-nums"
                />
              </div>
              <div>
                <label for="inc-fin" class="label-clinical">
                  Fecha fin <span class="text-rose-600">*</span>
                </label>
                <input
                  id="inc-fin"
                  v-model="modalIncapacidad.fechaFin"
                  type="date"
                  required
                  class="input-clinical tabular-nums"
                />
              </div>
            </div>

            <div>
              <label for="inc-motivo" class="label-clinical">
                Motivo médico <span class="text-rose-600">*</span>
              </label>
              <textarea
                id="inc-motivo"
                v-model="modalIncapacidad.motivo"
                required
                rows="3"
                placeholder="Justificación clínica de la incapacidad..."
                class="input-clinical"
              ></textarea>
            </div>

            <div class="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button type="button" @click="modalIncapacidad.abierto = false" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" :disabled="guardandoModal" class="btn-primary">
                <Loader2 v-if="guardandoModal" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{{ guardandoModal ? 'Emitiendo...' : 'Emitir incapacidad' }}</span>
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
import { useRoute } from 'vue-router'
import {
  Stethoscope,
  FileText,
  Calendar,
  CalendarCheck2,
  CalendarOff,
  CheckCircle2,
  Pill,
  Pencil,
  Plus,
  PlusCircle,
  Trash2,
  X,
  RefreshCw,
  Loader2,
  Search,
  FilterX,
  ShieldCheck,
  Lock
} from 'lucide-vue-next'
import api from '../services/api'
import { userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

const route = useRoute()

const esPaciente = computed(() => userRole.value === 'PACIENTE')
const puedeEscribir = computed(() => ['MEDICO', 'ADMINISTRADOR'].includes(userRole.value))

const tab = ref('historias')
const historias = ref([])
const incapacidades = ref([])
const citasDisponibles = ref([])
const medicamentos = ref([])
const cargando = ref(false)
const guardando = ref(false)
const guardandoModal = ref(false)
const mostrarFormulario = ref(false)

const busquedaTexto = ref(String(route.query.q || ''))
const filtroMedico = ref('')
const filtroEspecialidad = ref('')
const soloHoy = ref(false)
const paginaActual = ref(1)
const tamanoPagina = 8

watch([busquedaTexto, filtroMedico, filtroEspecialidad, soloHoy, tab], () => {
  paginaActual.value = 1
})

const citasAtendibles = computed(() =>
  citasDisponibles.value.filter((c) => c.idEstado === 501 || c.idEstado === 502)
)

const consultasHoy = computed(() => {
  const hoy = new Date().toISOString().slice(0, 10)
  return historias.value.filter((h) => String(h.fechaCita || '').startsWith(hoy)).length
})

const promedioDiasIncapacidad = computed(() => {
  if (incapacidades.value.length === 0) return 0
  let totalDias = 0
  let validos = 0
  for (const inc of incapacidades.value) {
    const ini = new Date(inc.fechaInicio)
    const fin = new Date(inc.fechaFin)
    if (!Number.isNaN(ini.getTime()) && !Number.isNaN(fin.getTime())) {
      const diff = Math.max(1, Math.round((fin - ini) / (1000 * 60 * 60 * 24)) + 1)
      totalDias += diff
      validos++
    }
  }
  return validos > 0 ? Math.round(totalDias / validos) : 0
})

const topDiagnosticos = computed(() => {
  const total = historias.value.length
  if (total === 0) return []
  const map = new Map()
  for (const h of historias.value) {
    const d = (h.diagnostico || '').trim()
    if (!d) continue
    map.set(d, (map.get(d) || 0) + 1)
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([nombre, cnt]) => ({
      nombre,
      porcentaje: Math.max(1, Math.round((cnt / total) * 100))
    }))
})

const medicosUnicos = computed(() => {
  return Array.from(new Set(historias.value.map((h) => h.nombreMedico).filter(Boolean))).sort()
})

const especialidadesUnicas = computed(() => {
  return Array.from(new Set(historias.value.map((h) => h.especialidad).filter(Boolean))).sort()
})

const historiasFiltradas = computed(() => {
  let list = historias.value
  const hoy = new Date().toISOString().slice(0, 10)
  if (soloHoy.value) {
    list = list.filter((h) => String(h.fechaCita || '').startsWith(hoy))
  }
  if (filtroMedico.value) {
    list = list.filter((h) => h.nombreMedico === filtroMedico.value)
  }
  if (filtroEspecialidad.value) {
    list = list.filter((h) => h.especialidad === filtroEspecialidad.value)
  }
  if (busquedaTexto.value) {
    const q = busquedaTexto.value.toLowerCase()
    list = list.filter(
      (h) =>
        (h.nombrePaciente && h.nombrePaciente.toLowerCase().includes(q)) ||
        (h.documentoPaciente && h.documentoPaciente.toLowerCase().includes(q)) ||
        (h.diagnostico && h.diagnostico.toLowerCase().includes(q)) ||
        (h.nombreMedico && h.nombreMedico.toLowerCase().includes(q)) ||
        String(h.idCita).includes(q) ||
        String(h.idHistoria).includes(q)
    )
  }
  return list
})

const incapacidadesFiltradas = computed(() => {
  if (!busquedaTexto.value) return incapacidades.value
  const q = busquedaTexto.value.toLowerCase()
  return incapacidades.value.filter(
    (inc) =>
      (inc.nombrePaciente && inc.nombrePaciente.toLowerCase().includes(q)) ||
      (inc.nombreMedico && inc.nombreMedico.toLowerCase().includes(q)) ||
      (inc.motivo && inc.motivo.toLowerCase().includes(q)) ||
      String(inc.idCita).includes(q) ||
      String(inc.idHistoria).includes(q)
  )
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(historiasFiltradas.value.length / tamanoPagina)))
const historiasPaginadas = computed(() => {
  const ini = (paginaActual.value - 1) * tamanoPagina
  return historiasFiltradas.value.slice(ini, ini + tamanoPagina)
})
const rangoInicio = computed(() => (historiasFiltradas.value.length === 0 ? 0 : (paginaActual.value - 1) * tamanoPagina + 1))
const rangoFin = computed(() => Math.min(paginaActual.value * tamanoPagina, historiasFiltradas.value.length))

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
  fechaInicio: new Date().toISOString().slice(0, 10),
  fechaFin: new Date().toISOString().slice(0, 10),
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
  await cargarTodo()
  if (route.query.idCita && puedeEscribir.value) {
    const id = Number(route.query.idCita)
    if (!Number.isNaN(id)) {
      form.idCita = id
      mostrarFormulario.value = true
    }
  }
})

function limpiarFiltros() {
  busquedaTexto.value = ''
  filtroMedico.value = ''
  filtroEspecialidad.value = ''
  soloHoy.value = false
}

async function cargarTodo() {
  const reqs = [cargarHistorias(), cargarIncapacidades()]
  if (puedeEscribir.value) {
    reqs.push(cargarCitas(), cargarMedicamentos())
  }
  await Promise.all(reqs)
}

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
    showAlert('success', 'Consulta guardada', `${res.data.mensaje}${res.data.idHistoria ? ` (Historia #${res.data.idHistoria})` : ''}`)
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
  guardandoModal.value = true
  try {
    const res = await api.put(`/historias/${modalEditar.idHistoria}`, {
      diagnostico: modalEditar.diagnostico,
      notas: modalEditar.notas
    })
    modalEditar.abierto = false
    showAlert('success', 'Historia actualizada', `${res.data.mensaje}. El cambio quedó registrado en auditoría.`)
    await cargarHistorias()
  } catch (err) {
    handleError(err, 'Error al actualizar historia clínica')
  } finally {
    guardandoModal.value = false
  }
}

function abrirModalReceta(hist) {
  modalReceta.idHistoria = hist.idHistoria
  modalReceta.items = [{ idMedicamento: '', cantidad: 1, descripcionUso: '' }]
  modalReceta.abierto = true
}

async function guardarReceta() {
  guardandoModal.value = true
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
    showAlert('success', 'Receta emitida', `${res.data.mensaje} (#${res.data.idReceta}). Disponible para dispensación en Farmacia.`)
  } catch (err) {
    handleError(err, 'Error al emitir receta médica')
  } finally {
    guardandoModal.value = false
  }
}

function abrirModalIncapacidad(hist) {
  modalIncapacidad.idHistoria = hist.idHistoria
  modalIncapacidad.motivo = ''
  modalIncapacidad.abierto = true
}

async function guardarIncapacidad() {
  guardandoModal.value = true
  try {
    const res = await api.post('/historias/incapacidades', {
      idHistoria: modalIncapacidad.idHistoria,
      fechaInicio: modalIncapacidad.fechaInicio,
      fechaFin: modalIncapacidad.fechaFin,
      motivo: modalIncapacidad.motivo
    })
    modalIncapacidad.abierto = false
    showAlert('success', 'Incapacidad emitida', `${res.data.mensaje} (#${res.data.idIncapacidad})`)
    await cargarIncapacidades()
  } catch (err) {
    handleError(err, 'Error al emitir incapacidad')
  } finally {
    guardandoModal.value = false
  }
}

function obtenerIniciales(nombre) {
  const parts = String(nombre || '').trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'HC'
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return ''
  return new Date(fechaStr).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function formatearFechaCorta(fechaStr) {
  if (!fechaStr) return '-'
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
    showAlert('error', defaultTitle, mensaje || 'Ocurrió un error al procesar la solicitud.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
