<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Header Section (Stitch) -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1.5">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clinical-container text-sapphire-800 text-[11px] font-semibold tracking-wider uppercase">
            <span class="w-1.5 h-1.5 rounded-full bg-sapphire-700 animate-pulse"></span>
            Administración y Accesos • Gestión de Credenciales y Roles
          </span>
        </div>
        <h1 class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
          Usuarios y personal
        </h1>
        <p class="text-sm text-slate-500 max-w-2xl mt-1">
          Gestiona el alta de médicos especialistas, farmacéuticos, recepcionistas y administradores, así como permisos y estado de cuentas en el ecosistema clínico.
        </p>
      </div>

      <div class="flex items-center gap-3 self-start md:self-auto shrink-0">
        <button
          type="button"
          @click="cargarUsuarios"
          :disabled="cargando"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/80 text-sapphire-700 text-xs font-semibold hover:bg-slate-50 transition-all shadow-card active:scale-95"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          <span>Actualizar</span>
        </button>

        <button
          type="button"
          @click="mostrarModalStaff = true"
          class="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sapphire-800 hover:bg-sapphire-700 text-white text-xs font-semibold transition-all shadow-md shadow-sapphire-800/20 active:scale-95"
        >
          <UserPlus class="w-4 h-4" aria-hidden="true" />
          <span>Registrar personal</span>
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

    <!-- Bento Stats & Analytical Metric Grid (Stitch 4 Cards) -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Usuarios</p>
          <p class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tabular-nums">{{ usuarios.length }}</p>
          <div class="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ stats.activos }} activos</span>
          </div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-sapphire-50 flex items-center justify-center text-sapphire-700">
          <Users class="w-6 h-6" aria-hidden="true" />
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Médicos Activos</p>
          <p class="font-heading text-2xl lg:text-3xl font-extrabold text-sapphire-700 tabular-nums">{{ stats.medicos }}</p>
          <div class="flex items-center gap-1 text-[11px] text-sapphire-600 font-medium">
            <Stethoscope class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Especialidades al día</span>
          </div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-clinical-50 flex items-center justify-center text-clinical-600">
          <Stethoscope class="w-6 h-6" aria-hidden="true" />
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Farmacia &amp; Recepción</p>
          <p class="font-heading text-2xl lg:text-3xl font-extrabold text-slate-900 tabular-nums">{{ stats.farmacia + stats.recepcion }}</p>
          <div class="flex items-center gap-1 text-[11px] text-clinical-600 font-medium tabular-nums">
            <span>{{ stats.farmacia }} farm. · {{ stats.recepcion }} recep.</span>
          </div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-clinical-50 flex items-center justify-center text-clinical-600">
          <Pill class="w-6 h-6" aria-hidden="true" />
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Inactivas / Bloqueadas</p>
          <p class="font-heading text-2xl lg:text-3xl font-extrabold text-rose-600 tabular-nums">{{ stats.inactivosOBloqueados }}</p>
          <div class="flex items-center gap-1 text-[11px] text-rose-600 font-medium">
            <AlertTriangle class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ stats.inactivosOBloqueados > 0 ? 'Requiere auditoría' : 'Sin incidencias' }}</span>
          </div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
          <UserX class="w-6 h-6" aria-hidden="true" />
        </div>
      </div>
    </section>

    <!-- Filter, Search & View Controls Bar (Stitch) -->
    <section class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col lg:flex-row items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-2 w-full lg:w-auto">
        <span class="text-xs font-bold uppercase text-slate-500 px-1">ROL:</span>
        <select
          id="filtro-rol-usuarios"
          v-model="filtroRol"
          @change="cargarUsuarios"
          aria-label="Filtrar por rol"
          class="pl-3.5 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-sapphire-600 cursor-pointer"
        >
          <option value="">Todos los roles</option>
          <option v-for="r in roles" :key="r.idParametro" :value="r.idParametro">
            {{ r.valor }}
          </option>
        </select>

        <!-- Quick Pill Selector -->
        <div class="hidden xl:flex items-center gap-1.5 ml-2">
          <button
            v-for="pill in ROLE_PILLS"
            :key="String(pill.id)"
            type="button"
            @click="seleccionarRolPill(pill.id)"
            :class="String(filtroRol) === String(pill.id)
              ? 'bg-sapphire-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          >
            {{ pill.label }}
          </button>
        </div>
      </div>

      <div class="flex items-center gap-3 w-full lg:w-auto justify-end">
        <div class="relative w-full lg:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            v-model="busqueda"
            type="text"
            aria-label="Buscar usuarios"
            placeholder="Buscar por nombre, usuario, cédula o email..."
            class="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 transition-all"
          />
        </div>

        <!-- View Mode Toggle -->
        <div class="flex items-center p-1 rounded-xl bg-slate-100 shrink-0">
          <button
            type="button"
            @click="vista = 'lista'"
            :class="vista === 'lista' ? 'bg-white text-sapphire-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
            class="p-1.5 rounded-lg transition-colors"
            title="Vista de lista"
            aria-label="Vista de lista"
          >
            <List class="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            @click="vista = 'tarjetas'"
            :class="vista === 'tarjetas' ? 'bg-white text-sapphire-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
            class="p-1.5 rounded-lg transition-colors"
            title="Vista en tarjetas"
            aria-label="Vista en tarjetas"
          >
            <LayoutGrid class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>

    <!-- List View (Table) -->
    <section v-if="vista === 'lista'" class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden flex flex-col">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/90 text-slate-500 text-[11px] font-bold tracking-wider uppercase border-b border-slate-200">
              <th class="py-3.5 px-6">ID</th>
              <th class="py-3.5 px-5">Usuario</th>
              <th class="py-3.5 px-5">Nombre completo &amp; contacto</th>
              <th class="py-3.5 px-5">Identificación</th>
              <th class="py-3.5 px-5">Rol</th>
              <th class="py-3.5 px-5">Estado</th>
              <th class="py-3.5 px-6 text-right">Gestión de estado</th>
            </tr>
          </thead>

          <tbody class="text-xs text-slate-800 divide-y divide-slate-100">
            <TableSkeleton v-if="cargando" :rows="6" :cols="7" />

            <tr v-else-if="usuariosFiltrados.length === 0">
              <td colspan="7">
                <EmptyState
                  :icon="Users"
                  title="Sin usuarios"
                  description="No hay cuentas registradas que coincidan con el filtro aplicado."
                />
              </td>
            </tr>

            <tr v-for="u in usuariosPaginados" :key="u.idUsuario" class="hover:bg-slate-50/70 transition-colors">
              <td class="py-4 px-6 font-mono text-slate-500 font-semibold tabular-nums">#{{ u.idUsuario }}</td>
              <td class="py-4 px-5 font-mono font-semibold text-sapphire-700" translate="no">{{ u.usuario }}</td>
              <td class="py-4 px-5">
                <div class="flex items-center gap-3">
                  <div
                    :class="avatarRolClass(u.idEntidad)"
                    class="w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0"
                  >
                    {{ iniciales(u.nombreCompleto) }}
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <span class="truncate">{{ u.nombreCompleto }}</span>
                      <BadgeCheck v-if="u.idEntidad === 102" class="w-4 h-4 text-sapphire-600 shrink-0" title="Médico" />
                      <ShieldCheck v-else-if="u.idEntidad === 104" class="w-4 h-4 text-amber-500 shrink-0" title="Administrador" />
                    </div>
                    <div class="text-[11px] text-slate-500 truncate">{{ u.correo || '-' }}</div>
                  </div>
                </div>
              </td>
              <td class="py-4 px-5 tabular-nums">
                <template v-if="u.numeroDocumento">
                  <span class="text-slate-400 block text-[11px]">{{ u.tipoDocumento }}:</span>
                  <span class="font-mono font-semibold text-slate-900">{{ u.numeroDocumento }}</span>
                </template>
                <span v-else class="text-slate-400">Sin documento</span>
              </td>
              <td class="py-4 px-5">
                <span
                  :class="rolBadgeClass(u.idEntidad)"
                  class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold"
                >
                  {{ u.rol }}
                </span>
              </td>
              <td class="py-4 px-5">
                <StatusBadge :code="u.idEstado" :label="u.estado" />
              </td>
              <td class="py-4 px-6 text-right whitespace-nowrap">
                <div class="flex items-center justify-end gap-2">
                  <button
                    v-if="u.idEstado !== 201"
                    type="button"
                    @click="cambiarEstado(u.idUsuario, 201)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-[11px] font-semibold transition-all"
                  >
                    <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Activar</span>
                  </button>

                  <button
                    v-if="u.idEstado === 201"
                    type="button"
                    @click="cambiarEstado(u.idUsuario, 202)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-[11px] font-semibold transition-all"
                  >
                    <PauseCircle class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inactivar</span>
                  </button>

                  <button
                    v-if="u.idEstado !== 203"
                    type="button"
                    @click="solicitarBloqueo(u)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-semibold transition-all"
                  >
                    <ShieldAlert class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Bloquear</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
        <div>
          Mostrando <span class="font-semibold text-slate-900">{{ rangoInicio }} - {{ rangoFin }}</span> de
          <span class="font-semibold text-slate-900">{{ usuariosFiltrados.length }}</span> usuarios
        </div>
        <div v-if="totalPaginas > 1" class="flex items-center gap-1.5">
          <button
            type="button"
            @click="paginaActual = Math.max(1, paginaActual - 1)"
            :disabled="paginaActual === 1"
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40"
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
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>

    <!-- Grid View (Cards) -->
    <section v-else class="space-y-4">
      <div v-if="usuariosFiltrados.length === 0" class="rounded-2xl bg-white border border-slate-200/80 p-8 shadow-card">
        <EmptyState
          :icon="Users"
          title="Sin usuarios"
          description="No hay cuentas registradas que coincidan con el filtro aplicado."
        />
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div
          v-for="u in usuariosPaginados"
          :key="u.idUsuario"
          class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex flex-col justify-between gap-4 hover:shadow-elevated transition-shadow"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div
                :class="avatarRolClass(u.idEntidad)"
                class="w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold text-sm shrink-0"
              >
                {{ iniciales(u.nombreCompleto) }}
              </div>
              <div class="min-w-0">
                <h3 class="font-heading text-sm font-bold text-slate-900 truncate">{{ u.nombreCompleto }}</h3>
                <p class="text-xs font-mono text-sapphire-700 truncate" translate="no">@{{ u.usuario }}</p>
              </div>
            </div>
            <StatusBadge :code="u.idEstado" :label="u.estado" />
          </div>

          <div class="space-y-1.5 text-xs text-slate-600 bg-slate-50/80 rounded-xl p-3 border border-slate-100">
            <div class="flex justify-between gap-2">
              <span class="text-slate-400">Rol</span>
              <span class="font-semibold text-slate-800">{{ u.rol }}</span>
            </div>
            <div class="flex justify-between gap-2 tabular-nums">
              <span class="text-slate-400">Documento</span>
              <span class="font-mono text-slate-800">{{ u.numeroDocumento || 'N/A' }}</span>
            </div>
            <div class="flex justify-between gap-2">
              <span class="text-slate-400">Correo</span>
              <span class="truncate text-slate-800">{{ u.correo || '-' }}</span>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              v-if="u.idEstado !== 201"
              type="button"
              @click="cambiarEstado(u.idUsuario, 201)"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-[11px] font-semibold"
            >
              <ShieldCheck class="w-3.5 h-3.5" />
              <span>Activar</span>
            </button>
            <button
              v-if="u.idEstado === 201"
              type="button"
              @click="cambiarEstado(u.idUsuario, 202)"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-[11px] font-semibold"
            >
              <PauseCircle class="w-3.5 h-3.5" />
              <span>Inactivar</span>
            </button>
            <button
              v-if="u.idEstado !== 203"
              type="button"
              @click="solicitarBloqueo(u)"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-semibold"
            >
              <ShieldAlert class="w-3.5 h-3.5" />
              <span>Bloquear</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Contextual Quick Stats & Clinical Privilege Information Bento (Stitch, sin CSV) -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-sapphire-50 flex items-center justify-center text-sapphire-700 shrink-0">
          <Lock class="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 class="font-heading text-sm font-bold text-slate-900">Políticas de Seguridad</h2>
          <p class="text-xs text-slate-500 mt-1 leading-relaxed">
            La inactivación o bloqueo de credenciales impide de inmediato el acceso a historias clínicas, prescripción y dispensación.
          </p>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-clinical-50 flex items-center justify-center text-clinical-600 shrink-0">
          <Database class="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 class="font-heading text-sm font-bold text-slate-900">Oracle Database Synced</h2>
          <p class="text-xs text-slate-500 mt-1 leading-relaxed">
            Roles y tablas PL/SQL sincronizados mediante <code class="font-mono text-sapphire-700">PKG_USUARIOS</code> con autenticación JWT e integridad transaccional.
          </p>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-card flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
          <ShieldCheck class="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 class="font-heading text-sm font-bold text-slate-900">Aislamiento VPD por Rol</h2>
          <p class="text-xs text-slate-500 mt-1 leading-relaxed">
            Cada usuario opera bajo su <code class="font-mono text-sapphire-700">CLIENT_IDENTIFIER</code> y queda auditado en <code class="font-mono text-sapphire-700">LOG_AUDITORIA</code>.
          </p>
        </div>
      </div>
    </section>

    <!-- Modal: Register New Staff -->
    <Teleport to="body">
      <div
        v-if="mostrarModalStaff"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-staff-title"
        @keydown.esc="mostrarModalStaff = false"
      >
        <div class="bg-white rounded-2xl shadow-elevated max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col overscroll-contain">
          <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
                <UserPlus class="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="modal-staff-title" class="font-heading font-bold text-sm text-slate-900">
                  Registrar nuevo personal
                </h3>
                <p class="text-[11px] text-slate-500">Crea una cuenta institucional para el equipo clínico o administrativo</p>
              </div>
            </div>
            <button
              type="button"
              @click="mostrarModalStaff = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Cerrar"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form @submit.prevent="crearStaff" class="p-6 space-y-4 overflow-y-auto">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label for="staff-rol" class="label-clinical">
                  Rol <span class="text-rose-600">*</span>
                </label>
                <select id="staff-rol" v-model="staffForm.idEntidad" required class="input-clinical py-2">
                  <option :value="102">Médico</option>
                  <option :value="103">Farmacéutico</option>
                  <option :value="105">Recepcionista</option>
                  <option :value="104">Administrador</option>
                </select>
              </div>
              <div>
                <label for="staff-tipo-doc" class="label-clinical">
                  Tipo doc. <span class="text-rose-600">*</span>
                </label>
                <select id="staff-tipo-doc" v-model="staffForm.idTipoDocumento" required class="input-clinical py-2">
                  <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">
                    {{ td.valor }}
                  </option>
                </select>
              </div>
              <div>
                <label for="staff-num-doc" class="label-clinical">
                  Número doc. <span class="text-rose-600">*</span>
                </label>
                <input
                  id="staff-num-doc"
                  v-model="staffForm.numeroDocumento"
                  type="text"
                  required
                  class="input-clinical py-2 tabular-nums"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="staff-nombres" class="label-clinical">
                  Nombres <span class="text-rose-600">*</span>
                </label>
                <input id="staff-nombres" v-model="staffForm.nombres" type="text" required class="input-clinical py-2" />
              </div>
              <div>
                <label for="staff-apellidos" class="label-clinical">
                  Apellidos <span class="text-rose-600">*</span>
                </label>
                <input id="staff-apellidos" v-model="staffForm.apellidos" type="text" required class="input-clinical py-2" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="staff-correo" class="label-clinical">Correo</label>
                <input
                  id="staff-correo"
                  v-model="staffForm.correo"
                  type="email"
                  spellcheck="false"
                  class="input-clinical py-2"
                />
              </div>
              <div>
                <label for="staff-tel" class="label-clinical">Teléfono</label>
                <input id="staff-tel" v-model="staffForm.telefono" type="tel" class="input-clinical py-2 tabular-nums" />
              </div>
            </div>

            <div v-if="staffForm.idEntidad === 102 || staffForm.idEntidad === 103" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="staff-tarjeta" class="label-clinical">
                  Tarjeta profesional <span class="text-rose-600">*</span>
                </label>
                <input
                  id="staff-tarjeta"
                  v-model="staffForm.tarjetaProfesional"
                  type="text"
                  required
                  class="input-clinical py-2 tabular-nums"
                />
              </div>
              <div v-if="staffForm.idEntidad === 102">
                <label for="staff-esp" class="label-clinical">
                  Especialidad <span class="text-rose-600">*</span>
                </label>
                <select id="staff-esp" v-model="staffForm.idEspecialidad" required class="input-clinical py-2">
                  <option value="" disabled>-- Seleccione --</option>
                  <option v-for="esp in especialidades" :key="esp.idEspecialidad" :value="esp.idEspecialidad">
                    {{ esp.nombre }}
                  </option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label for="staff-usuario" class="label-clinical">
                  Usuario <span class="text-rose-600">*</span>
                </label>
                <input
                  id="staff-usuario"
                  v-model="staffForm.usuario"
                  type="text"
                  required
                  spellcheck="false"
                  autocomplete="off"
                  class="input-clinical py-2"
                />
              </div>
              <div>
                <label for="staff-pass" class="label-clinical">
                  Contraseña <span class="text-rose-600">*</span>
                  <span class="font-normal text-slate-400">(mín. 6)</span>
                </label>
                <div class="relative">
                  <input
                    id="staff-pass"
                    v-model="staffForm.contrasena"
                    :type="mostrarPassStaff ? 'text' : 'password'"
                    required
                    minlength="6"
                    autocomplete="new-password"
                    class="input-clinical py-2 pr-9"
                  />
                  <button
                    type="button"
                    @click="mostrarPassStaff = !mostrarPassStaff"
                    class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    :aria-label="mostrarPassStaff ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  >
                    <EyeOff v-if="mostrarPassStaff" class="w-4 h-4" aria-hidden="true" />
                    <Eye v-else class="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button type="button" @click="mostrarModalStaff = false" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" :disabled="guardandoStaff" class="btn-primary">
                <Loader2 v-if="guardandoStaff" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{{ guardandoStaff ? 'Creando…' : 'Crear usuario' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <ConfirmDialog
      :open="confirmState.open"
      title="Bloquear cuenta de usuario"
      :message="confirmState.message"
      confirm-label="Sí, bloquear cuenta"
      :danger="true"
      :loading="confirmState.loading"
      @confirm="confirmarBloqueo"
      @cancel="confirmState.open = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Users,
  UserPlus,
  UserX,
  Search,
  RefreshCw,
  ShieldCheck,
  PauseCircle,
  ShieldAlert,
  Stethoscope,
  Pill,
  AlertTriangle,
  BadgeCheck,
  Lock,
  Database,
  List,
  LayoutGrid,
  Eye,
  EyeOff,
  Loader2,
  X
} from 'lucide-vue-next'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'
import StatusBadge from '../components/StatusBadge.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const ROLE_PILLS = [
  { id: '', label: 'Todos' },
  { id: 102, label: 'Médicos' },
  { id: 103, label: 'Farmacia' },
  { id: 105, label: 'Recepción' },
  { id: 104, label: 'Admin' },
  { id: 101, label: 'Pacientes' }
]

const usuarios = ref([])
const roles = ref([])
const tiposDocumento = ref([])
const especialidades = ref([])
const filtroRol = ref('')
const busqueda = ref('')
const vista = ref('lista')
const paginaActual = ref(1)
const tamanoPagina = 10
const cargando = ref(false)
const mostrarModalStaff = ref(false)
const guardandoStaff = ref(false)
const mostrarPassStaff = ref(false)

watch([busqueda, filtroRol, vista], () => {
  paginaActual.value = 1
})

const staffForm = reactive({
  idEntidad: 102,
  idTipoDocumento: 901,
  numeroDocumento: '',
  nombres: '',
  apellidos: '',
  correo: '',
  telefono: '',
  tarjetaProfesional: '',
  idEspecialidad: '',
  usuario: '',
  contrasena: ''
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
  idUsuario: null,
  message: '',
  loading: false
})

const stats = computed(() => {
  let activos = 0
  let medicos = 0
  let farmacia = 0
  let recepcion = 0
  let inactivosOBloqueados = 0
  for (const u of usuarios.value) {
    if (u.idEstado === 201) activos++
    else inactivosOBloqueados++
    if (u.idEntidad === 102) medicos++
    else if (u.idEntidad === 103) farmacia++
    else if (u.idEntidad === 105) recepcion++
  }
  return { activos, medicos, farmacia, recepcion, inactivosOBloqueados }
})

const usuariosFiltrados = computed(() => {
  if (!busqueda.value) return usuarios.value
  const q = busqueda.value.toLowerCase()
  return usuarios.value.filter(
    (u) =>
      (u.usuario && u.usuario.toLowerCase().includes(q)) ||
      (u.nombreCompleto && u.nombreCompleto.toLowerCase().includes(q)) ||
      (u.numeroDocumento && u.numeroDocumento.toLowerCase().includes(q)) ||
      (u.correo && u.correo.toLowerCase().includes(q))
  )
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(usuariosFiltrados.value.length / tamanoPagina)))
const usuariosPaginados = computed(() => {
  const ini = (paginaActual.value - 1) * tamanoPagina
  return usuariosFiltrados.value.slice(ini, ini + tamanoPagina)
})
const rangoInicio = computed(() => (usuariosFiltrados.value.length === 0 ? 0 : (paginaActual.value - 1) * tamanoPagina + 1))
const rangoFin = computed(() => Math.min(paginaActual.value * tamanoPagina, usuariosFiltrados.value.length))

function seleccionarRolPill(id) {
  filtroRol.value = id
  cargarUsuarios()
}

function iniciales(nombre) {
  const parts = String(nombre || '').trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'US'
}

function avatarRolClass(idEntidad) {
  if (idEntidad === 102) return 'bg-gradient-to-tr from-sapphire-700 to-clinical-600'
  if (idEntidad === 103) return 'bg-gradient-to-tr from-clinical-700 to-purple-600'
  if (idEntidad === 105) return 'bg-gradient-to-tr from-sky-600 to-clinical-500'
  if (idEntidad === 104) return 'bg-gradient-to-tr from-sapphire-900 to-sapphire-700'
  return 'bg-gradient-to-tr from-slate-600 to-slate-400'
}

function rolBadgeClass(idEntidad) {
  if (idEntidad === 102) return 'bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70'
  if (idEntidad === 103) return 'bg-clinical-50 text-clinical-700 border border-clinical-200/70'
  if (idEntidad === 105) return 'bg-sky-50 text-sky-700 border border-sky-200/70'
  if (idEntidad === 104) return 'bg-sapphire-800 text-white'
  return 'bg-slate-100 text-slate-700'
}

onMounted(async () => {
  await Promise.all([cargarCatalogos(), cargarUsuarios()])
})

async function cargarCatalogos() {
  try {
    const [resRoles, resDoc, resEsp] = await Promise.all([
      api.get('/parametros/TIPO_ENTIDAD'),
      api.get('/parametros/TIPO_DOCUMENTO'),
      api.get('/medicos/especialidades')
    ])
    roles.value = resRoles.data || []
    tiposDocumento.value = resDoc.data || []
    especialidades.value = resEsp.data || []
  } catch (err) {
    console.error(err)
  }
}

async function cargarUsuarios() {
  cargando.value = true
  try {
    const params = {}
    if (filtroRol.value) params.idEntidad = filtroRol.value
    const res = await api.get('/admin/usuarios', { params })
    usuarios.value = res.data || []
  } catch (err) {
    handleError(err, 'Error al cargar usuarios')
  } finally {
    cargando.value = false
  }
}

async function crearStaff() {
  guardandoStaff.value = true
  try {
    const payload = {
      ...staffForm,
      idEntidad: Number(staffForm.idEntidad),
      idTipoDocumento: Number(staffForm.idTipoDocumento),
      idEspecialidad: staffForm.idEntidad === 102 ? Number(staffForm.idEspecialidad) : null
    }
    const res = await api.post('/admin/usuarios/staff', payload)
    mostrarModalStaff.value = false
    showAlert('success', 'Personal registrado', `${res.data.mensaje} (ID Usuario #${res.data.idUsuario})`)
    await cargarUsuarios()
  } catch (err) {
    handleError(err, 'Error al registrar personal')
  } finally {
    guardandoStaff.value = false
  }
}

async function cambiarEstado(idUsuario, idEstado) {
  try {
    const res = await api.put(`/admin/usuarios/${idUsuario}/estado`, { idEstado })
    showAlert('success', 'Estado actualizado', res.data.mensaje)
    await cargarUsuarios()
  } catch (err) {
    handleError(err, 'Error al cambiar el estado del usuario')
  }
}

function solicitarBloqueo(u) {
  confirmState.idUsuario = u.idUsuario
  confirmState.message = `¿Seguro que deseas bloquear la cuenta de ${u.nombreCompleto} (@${u.usuario})? No podrá iniciar sesión hasta ser reactivada.`
  confirmState.open = true
}

async function confirmarBloqueo() {
  if (!confirmState.idUsuario) return
  confirmState.loading = true
  try {
    await cambiarEstado(confirmState.idUsuario, 203)
  } finally {
    confirmState.loading = false
    confirmState.open = false
    confirmState.idUsuario = null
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
    showAlert('error', defaultTitle, mensaje || 'Ocurrió un error al procesar la solicitud.', codigoOracle)
  } else {
    showAlert('error', defaultTitle, err.message)
  }
}
</script>
