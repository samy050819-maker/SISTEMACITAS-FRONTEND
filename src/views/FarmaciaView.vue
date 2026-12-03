<template>
  <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
    <!-- Module Header & Fast Toolbar (Stitch) -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1.5 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-[11px] font-bold uppercase tracking-wider">
            {{ esPaciente ? 'Portal de Salud' : (esFarmaceutico ? 'Módulo de Dispensación' : 'Módulo de Farmacia') }}
          </span>
          <span class="text-slate-300">•</span>
          <span class="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {{ esPaciente ? 'Fórmulas Digitales Sincronizadas' : 'Bodega Central Activa' }}
          </span>
        </div>
        <h1 class="font-heading text-2xl font-bold text-slate-900 tracking-tight">
          {{ esPaciente ? 'Mis recetas médicas' : (esFarmaceutico ? 'Dispensación de medicamentos' : 'Farmacia, dispensación e inventario') }}
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          {{ esPaciente
            ? 'Consulta tus fórmulas médicas y verifica el estado de entrega en farmacia.'
            : (esFarmaceutico
              ? 'Gestiona la entrega total o parcial de fórmulas y el seguimiento de recetas médicas.'
              : 'Gestiona la dispensación ágil de recetas médicas, despacho seguro y monitoreo de alertas de stock crítico.') }}
        </p>
      </div>

      <!-- Quick action buttons -->
      <div class="flex items-center gap-3 shrink-0">
        <button
          type="button"
          @click="cargarDatos"
          :disabled="cargando"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:text-sapphire-700 hover:bg-sapphire-50/50 shadow-card transition-all duration-150 active:scale-95 text-xs font-semibold"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': cargando }" aria-hidden="true" />
          <span>{{ esPaciente ? 'Actualizar' : (esFarmaceutico ? 'Actualizar recetas' : 'Actualizar inventario') }}</span>
        </button>

        <button
          v-if="!esPaciente && !esFarmaceutico"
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

    <!-- Patient View: My Prescriptions (Stitch Adapted) -->
    <template v-if="esPaciente">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total formulado</p>
            <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">{{ recetas.length }}</p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
            <Pill class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Pendientes / Parciales</p>
            <p class="font-heading text-2xl text-amber-700 font-bold mt-1 tabular-nums">
              {{ recetas.filter((r) => r.idEstadoReceta === 601 || r.idEstadoReceta === 602).length }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
        <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Dispensadas</p>
            <p class="font-heading text-2xl text-emerald-700 font-bold mt-1 tabular-nums">
              {{ recetas.filter((r) => r.idEstadoReceta === 603).length }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="font-heading font-bold text-slate-900 text-sm">Historial de recetas emitidas</h2>
            <p class="text-xs text-slate-500">Detalle de medicamentos formulados en tus consultas</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button
              v-for="f in ['ALL', 'PENDIENTES', 'COMPLETADAS']"
              :key="f"
              type="button"
              @click="filtroTab = f"
              :class="filtroTab === f
                ? 'bg-sapphire-700 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
            >
              {{ f === 'ALL' ? 'Todas' : f === 'PENDIENTES' ? 'Por reclamar' : 'Dispensadas' }}
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50/90 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th class="px-5 py-3.5">Receta</th>
                <th class="px-5 py-3.5">Fecha</th>
                <th class="px-5 py-3.5">Médico</th>
                <th class="px-5 py-3.5">Medicamento</th>
                <th class="px-5 py-3.5">Posología</th>
                <th class="px-5 py-3.5 text-center">Formulado / Pend.</th>
                <th class="px-5 py-3.5">Estado</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <TableSkeleton v-if="cargando" :rows="5" :cols="7" />
              <tr v-else-if="recetasFiltradas.length === 0">
                <td colspan="7">
                  <EmptyState
                    :icon="Pill"
                    title="Sin recetas emitidas"
                    description="No tienes medicamentos registrados para el filtro seleccionado."
                  />
                </td>
              </tr>
              <tr v-for="rec in recetasFiltradas" :key="rec.idReceta + '-' + (rec.idDetalle || '')" class="hover:bg-slate-50/80 transition-colors">
                <td class="px-5 py-3.5 font-mono text-xs font-bold text-sapphire-700 tabular-nums">#{{ rec.idReceta }}</td>
                <td class="px-5 py-3.5 text-xs tabular-nums">{{ rec.fechaEmision }}</td>
                <td class="px-5 py-3.5 text-xs font-medium text-slate-800">{{ rec.nombreMedico }}</td>
                <td class="px-5 py-3.5 font-semibold text-slate-900">{{ rec.nombreMedicamento || 'Sin detalle' }}</td>
                <td class="px-5 py-3.5 text-xs text-slate-500 max-w-xs">{{ rec.descripcionUso || '-' }}</td>
                <td class="px-5 py-3.5 text-center font-mono text-xs tabular-nums">
                  {{ rec.cantidadRecetada ?? '-' }} / <span class="font-bold text-slate-900">{{ rec.cantidadPendiente ?? '-' }}</span>
                </td>
                <td class="px-5 py-3.5">
                  <StatusBadge :code="rec.idEstadoReceta" :label="rec.estadoReceta || 'Emitida'" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- Pharmacist / Admin View (Exact Stitch Model) -->
    <template v-else>
      <!-- Priority Banner: Stock Crítico (Admin - solo mientras existan medicamentos bajo mínimo) -->
      <div
        v-if="!esFarmaceutico && medicamentosCriticos.length > 0"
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
              @click="abrirRestock(medicamentosCriticos[0] || medicamentos[0])"
              class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              Gestionar reposición
            </button>
          </div>
        </div>
      </div>

      <!-- Bento Stats Strip -->
      <div :class="esFarmaceutico ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'" class="grid gap-4">
        <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Recetas pendientes</p>
            <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
              {{ recetasPendientesCount }} <span class="text-xs text-slate-500 font-normal">ítems</span>
            </p>
            <span class="text-xs font-medium text-sapphire-700 flex items-center gap-1 mt-1">
              <Clock class="w-3.5 h-3.5" aria-hidden="true" /> Por dispensar
            </span>
          </div>
          <div class="w-11 h-11 rounded-xl bg-sapphire-50 border border-sapphire-100 flex items-center justify-center text-sapphire-700">
            <ClipboardList class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Entregas parciales</p>
            <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
              {{ recetasParcialesCount }} <span class="text-xs text-slate-500 font-normal">en curso</span>
            </p>
            <span class="text-xs font-medium text-amber-600 flex items-center gap-1 mt-1">
              <PackageMinus class="w-3.5 h-3.5" aria-hidden="true" /> Saldo pendiente
            </span>
          </div>
          <div class="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700">
            <PackageCheck class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div v-if="!esFarmaceutico" class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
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

        <div v-if="!esFarmaceutico" class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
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

        <div v-if="esFarmaceutico" class="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Recetas completadas</p>
            <p class="font-heading text-2xl text-slate-900 font-bold mt-1 tabular-nums">
              {{ contarPorTab('COMPLETADAS') }} <span class="text-xs text-slate-500 font-normal">ítems</span>
            </p>
            <span class="text-xs font-medium text-emerald-700 flex items-center gap-1 mt-1">
              <CheckCircle2 class="w-3.5 h-3.5" aria-hidden="true" /> Entregadas
            </span>
          </div>
          <div class="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
            <CheckCircle2 class="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      <!-- Main 2-Column Operational Grid (12 cols) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left Column: Dispensación Rápida (4 cols) -->
        <div class="lg:col-span-4 flex flex-col space-y-4">
          <div class="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card">
            <div class="flex items-center gap-3 pb-5 mb-5 border-b border-slate-200/80">
              <div class="w-10 h-10 rounded-xl bg-sapphire-50 border border-sapphire-100 flex items-center justify-center text-sapphire-700">
                <PackageCheck class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
              </div>
              <div>
                <h2 class="font-heading text-base text-slate-900 font-bold">Dispensar medicamento</h2>
                <p class="text-xs text-slate-500">Entrega total o parcial de fórmulas</p>
              </div>
            </div>

            <form @submit.prevent="dispensar" class="space-y-4">
              <div>
                <label for="farm-item" class="label-clinical">
                  1. Ítem de receta pendiente <span class="text-rose-600 font-bold">*</span>
                </label>
                <select
                  id="farm-item"
                  v-model="selectedKey"
                  required
                  @change="onItemSelected"
                  class="input-clinical text-xs"
                >
                  <option value="" disabled>-- Seleccione receta y medicamento --</option>
                  <option
                    v-for="rec in itemsDispensables"
                    :key="rec.idReceta + '-' + rec.idMedicamento"
                    :value="rec.idReceta + '-' + rec.idMedicamento"
                  >
                    #{{ rec.idReceta }} — {{ rec.nombrePaciente }} ({{ rec.nombreMedicamento }}, pend: {{ rec.cantidadPendiente }})
                  </option>
                </select>
                <p v-if="form.idMedicamento" class="text-[11px] text-sapphire-700 mt-1.5 flex items-center gap-1 tabular-nums">
                  <Package class="w-3.5 h-3.5" aria-hidden="true" />
                  Stock en bodega disponible: <span class="font-bold">{{ stockItemSeleccionado }} unidades</span>
                </p>
              </div>

              <div>
                <label for="farm-cantidad" class="label-clinical">
                  2. Cantidad a dispensar <span class="text-rose-600 font-bold">*</span>
                </label>
                <div class="relative flex items-center">
                  <input
                    id="farm-cantidad"
                    type="number"
                    v-model.number="form.cantidad"
                    required
                    min="1"
                    :max="maxPendiente || undefined"
                    class="input-clinical pr-32 font-semibold tabular-nums"
                  />
                  <div v-if="maxPendiente" class="absolute right-2 flex items-center gap-1">
                    <button
                      type="button"
                      @click="form.cantidad = 1"
                      class="px-2 py-1 rounded-lg bg-slate-200/70 text-slate-600 text-[11px] hover:text-sapphire-700 hover:bg-sapphire-50 transition-colors font-semibold"
                    >
                      1
                    </button>
                    <button
                      v-if="maxPendiente >= 5"
                      type="button"
                      @click="form.cantidad = Math.min(15, maxPendiente)"
                      class="px-2 py-1 rounded-lg bg-slate-200/70 text-slate-600 text-[11px] hover:text-sapphire-700 hover:bg-sapphire-50 transition-colors font-semibold"
                    >
                      {{ Math.min(15, maxPendiente) }}
                    </button>
                    <button
                      type="button"
                      @click="form.cantidad = maxPendiente"
                      class="px-2 py-1 rounded-lg bg-slate-200/70 text-slate-600 text-[11px] hover:text-sapphire-700 hover:bg-sapphire-50 transition-colors font-semibold"
                    >
                      Todo ({{ maxPendiente }})
                    </button>
                  </div>
                </div>
              </div>

              <!-- Metadata Context Card -->
              <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-slate-600 text-xs tabular-nums">
                <div class="flex items-center justify-between">
                  <span class="text-slate-500">Código medicamento:</span>
                  <span class="font-semibold text-slate-900 font-mono">
                    {{ form.idMedicamento ? `#${form.idMedicamento}` : 'Sin seleccionar' }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-slate-500">Pendiente por entregar:</span>
                  <span class="font-bold text-slate-900">{{ maxPendiente ?? '-' }} uds</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-slate-500">Dispensador:</span>
                  <span class="text-slate-900 font-medium flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    {{ currentUser?.nombreCompleto }}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                :disabled="dispensando || !form.idReceta || !form.idMedicamento"
                class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-sapphire-700 to-sapphire-600 hover:from-sapphire-800 hover:to-sapphire-700 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-sapphire-800/25 active:scale-[0.99] transition-all"
              >
                <Loader2 v-if="dispensando" class="w-4 h-4 animate-spin" aria-hidden="true" />
                <PackageCheck v-else class="w-4 h-4" aria-hidden="true" />
                <span>{{ dispensando ? 'Dispensando...' : 'Confirmar dispensación' }}</span>
              </button>
            </form>
          </div>

          <!-- Quick Critical Stock Card (solo Admin; Farmacéutico usa Medicamentos e Inventario) -->
          <div v-if="!esFarmaceutico" class="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-bold text-slate-900">Reposición prioritaria</h3>
              <AlertTriangle class="w-4 h-4 text-amber-600" aria-hidden="true" />
            </div>
            <div v-if="medicamentosCriticos.length === 0" class="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-xl p-3">
              Todos los medicamentos cumplen con el stock mínimo.
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="m in medicamentosCriticos.slice(0, 3)"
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
        </div>

        <!-- Right Column: Recetas Médicas + Inventario (8 cols) -->
        <div class="lg:col-span-8 flex flex-col space-y-6">
          <!-- Prescriptions Card -->
          <div class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden flex flex-col">
            <div class="p-6 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-2.5">
                  <h2 class="font-heading text-base text-slate-900 font-bold">Recetas médicas</h2>
                  <span class="px-2.5 py-0.5 rounded-full bg-sapphire-50 text-sapphire-700 border border-sapphire-200/70 text-xs font-bold tabular-nums">
                    {{ recetasFiltradas.length }} ítems
                  </span>
                </div>
                <p class="text-xs text-slate-500 mt-0.5">Fórmulas emitidas, entregas parciales y completadas</p>
              </div>

              <div class="relative w-full md:w-64">
                <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  v-model="busquedaRecetas"
                  type="text"
                  aria-label="Buscar receta o paciente"
                  placeholder="Buscar paciente, medicamento o #receta..."
                  class="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-sapphire-600 focus:ring-2 focus:ring-sapphire-600/20 focus:outline-none"
                />
              </div>
            </div>

            <!-- Filter Tabs (Stitch) -->
            <div class="px-6 flex items-center gap-2 border-b border-slate-200/80 pb-3 overflow-x-auto">
              <button
                v-for="tabItem in TABS_RECETAS"
                :key="tabItem.key"
                type="button"
                @click="filtroTab = tabItem.key"
                :class="filtroTab === tabItem.key
                  ? 'bg-sapphire-700 text-white shadow-sm font-semibold'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 font-medium'"
                class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors tabular-nums"
              >
                {{ tabItem.label }} ({{ contarPorTab(tabItem.key) }})
              </button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th class="py-3 px-6">Receta</th>
                    <th class="py-3 px-4">Paciente</th>
                    <th class="py-3 px-4">Medicamento</th>
                    <th class="py-3 px-4 text-center">Pend. / Total</th>
                    <th class="py-3 px-4 text-center">Stock</th>
                    <th class="py-3 px-4">Estado</th>
                    <th class="py-3 px-6 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200/80 text-xs">
                  <TableSkeleton v-if="cargando" :rows="5" :cols="7" />

                  <tr v-else-if="recetasFiltradas.length === 0">
                    <td colspan="7">
                      <EmptyState
                        :icon="Pill"
                        title="No hay recetas en esta vista"
                        description="Ajusta el filtro o la búsqueda para ver otras fórmulas médicas."
                      />
                    </td>
                  </tr>

                  <tr
                    v-for="rec in recetasPaginadas"
                    :key="rec.idReceta + '-' + (rec.idDetalle || rec.idMedicamento || '')"
                    :class="rec.idEstadoReceta === 603 ? 'opacity-80 bg-slate-50/40' : (rec.stockDisponible !== null && rec.stockDisponible < 20 ? 'bg-rose-50/20 hover:bg-rose-50/40' : 'hover:bg-sapphire-50/30')"
                    class="transition-colors"
                  >
                    <td class="py-4 px-6 font-bold text-slate-900 font-mono tabular-nums">#{{ rec.idReceta }}</td>
                    <td class="py-4 px-4">
                      <div class="font-bold text-slate-900">{{ rec.nombrePaciente }}</div>
                      <div class="text-[11px] text-slate-500">Dr(a). {{ rec.nombreMedico }}</div>
                    </td>
                    <td class="py-4 px-4">
                      <div class="font-semibold text-slate-900">{{ rec.nombreMedicamento || 'N/A' }}</div>
                      <div class="text-[11px] text-slate-500">{{ rec.descripcionUso || '' }}</div>
                    </td>
                    <td class="py-4 px-4 text-center whitespace-nowrap font-mono tabular-nums">
                      <span
                        class="font-bold"
                        :class="rec.cantidadPendiente === 0 ? 'text-emerald-700' : rec.idEstadoReceta === 602 ? 'text-amber-700' : 'text-slate-900'"
                      >
                        {{ rec.cantidadPendiente ?? '-' }}
                      </span>
                      <span class="text-slate-400"> / {{ rec.cantidadRecetada ?? '-' }}</span>
                    </td>
                    <td class="py-4 px-4 text-center font-mono font-medium text-slate-800 tabular-nums">
                      {{ rec.stockDisponible ?? '-' }}
                    </td>
                    <td class="py-4 px-4 whitespace-nowrap">
                      <StatusBadge :code="rec.idEstadoReceta" :label="rec.estadoDetalle || rec.estadoReceta || 'Emitida'" />
                    </td>
                    <td class="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        v-if="rec.idMedicamento && (rec.cantidadPendiente || 0) > 0"
                        type="button"
                        @click="seleccionarParaDispensar(rec)"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sapphire-50 hover:bg-sapphire-100 text-sapphire-700 border border-sapphire-200/60 text-xs font-semibold transition-colors active:scale-95"
                      >
                        <ArrowDownLeft class="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cargar</span>
                      </button>
                      <span v-else class="text-xs font-mono text-slate-400">-</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="p-4 px-6 bg-slate-50/60 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
              <span>Mostrando {{ recetasPaginadas.length }} de {{ recetasFiltradas.length }} recetas</span>
              <div v-if="totalPaginasRecetas > 1" class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="paginaRecetas = Math.max(1, paginaRecetas - 1)"
                  :disabled="paginaRecetas === 1"
                  class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  Anterior
                </button>
                <span class="px-2.5 py-1 rounded-lg bg-sapphire-700 text-white font-bold">
                  {{ paginaRecetas }} / {{ totalPaginasRecetas }}
                </span>
                <button
                  type="button"
                  @click="paginaRecetas = Math.min(totalPaginasRecetas, paginaRecetas + 1)"
                  :disabled="paginaRecetas === totalPaginasRecetas"
                  class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>

          <!-- Inventory Card (solo Admin; Farmacéutico usa Medicamentos e Inventario) -->
          <div v-if="!esFarmaceutico" class="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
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
                  <TableSkeleton v-if="cargando" :rows="4" :cols="5" />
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
      </div>

      <!-- Operational Audit Trail Quick Bar (Stitch) -->
      <div class="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-clinical-50 border border-clinical-100 flex items-center justify-center text-clinical-600 shrink-0">
            <ShieldCheck class="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p class="text-sm font-bold text-slate-900">Validación de trazabilidad y disparadores PL/SQL</p>
            <p class="text-xs text-slate-500">Cada entrega y movimiento de inventario dispara <code class="font-mono text-sapphire-700">TRG_ALERTA_STOCK</code> con descuento atómico en kardex.</p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-semibold flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> DB Sync OK
          </span>
          <RouterLink
            v-if="esAdmin"
            to="/auditoria"
            class="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-slate-700 text-xs font-semibold hover:bg-slate-200/70 transition-colors"
          >
            Ver bitácora
          </RouterLink>
        </div>
      </div>

      <!-- Modal: Restock Medication -->
      <Teleport to="body">
        <div
          v-if="restockModal.abierto"
          class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[4px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-restock-title"
          @keydown.esc="restockModal.abierto = false"
        >
          <div class="bg-white rounded-2xl shadow-elevated max-w-sm w-full overflow-hidden border border-slate-200 overscroll-contain">
            <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg bg-sapphire-50 text-sapphire-700 flex items-center justify-center">
                  <Package class="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 id="modal-restock-title" class="font-heading font-bold text-sm text-slate-900">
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
                <label for="restock-med" class="label-clinical">
                  Medicamento <span class="text-rose-600">*</span>
                </label>
                <select id="restock-med" v-model="restockModal.idMedicamento" required class="input-clinical">
                  <option value="" disabled>-- Seleccione medicamento --</option>
                  <option v-for="m in medicamentos" :key="m.idMedicamento" :value="m.idMedicamento">
                    {{ m.nombre }} (Stock: {{ m.stockDisponible }})
                  </option>
                </select>
              </div>

              <div>
                <label for="restock-cantidad" class="label-clinical">
                  Unidades a ingresar <span class="text-rose-600">*</span>
                </label>
                <input
                  id="restock-cantidad"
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
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Pill,
  Package,
  PackageCheck,
  PackageMinus,
  AlertTriangle,
  RefreshCw,
  Plus,
  PlusSquare,
  ArrowDownLeft,
  Loader2,
  X,
  Search,
  Clock,
  CheckCircle2,
  ClipboardList,
  ShieldCheck
} from 'lucide-vue-next'
import api from '../services/api'
import { currentUser, userRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'
import StatusBadge from '../components/StatusBadge.vue'
import EmptyState from '../components/EmptyState.vue'
import TableSkeleton from '../components/TableSkeleton.vue'

const TABS_RECETAS = [
  { key: 'ALL', label: 'Todos' },
  { key: 'PENDIENTES', label: 'Pendientes' },
  { key: 'PARCIALES', label: 'Dispensado parcial' },
  { key: 'COMPLETADAS', label: 'Completadas' }
]

const esPaciente = computed(() => userRole.value === 'PACIENTE')
const esAdmin = computed(() => userRole.value === 'ADMINISTRADOR')
const esFarmaceutico = computed(() => userRole.value === 'FARMACEUTICO')

const recetas = ref([])
const medicamentos = ref([])
const alertasStock = ref([])
const selectedKey = ref('')
const maxPendiente = ref(null)
const stockItemSeleccionado = ref(null)
const cargando = ref(false)
const dispensando = ref(false)
const guardandoRestock = ref(false)

const filtroTab = ref('ALL')
const busquedaRecetas = ref('')
const busquedaMeds = ref('')
const paginaRecetas = ref(1)
const paginaMeds = ref(1)
const tamanoRecetas = 8
const tamanoMeds = 8

watch([filtroTab, busquedaRecetas], () => {
  paginaRecetas.value = 1
})
watch(busquedaMeds, () => {
  paginaMeds.value = 1
})

const itemsDispensables = computed(() =>
  recetas.value.filter((r) => r.idMedicamento && (r.cantidadPendiente || 0) > 0)
)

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

const recetasPendientesCount = computed(() =>
  recetas.value.filter((r) => r.idEstadoReceta === 601 || r.idEstadoReceta === 602).length
)

const recetasParcialesCount = computed(() =>
  recetas.value.filter((r) => r.idEstadoReceta === 602).length
)

const porcentajeStockOptimo = computed(() => {
  if (medicamentos.value.length === 0) return '100.0'
  const optimos = medicamentos.value.length - medicamentosCriticos.value.length
  return ((optimos / medicamentos.value.length) * 100).toFixed(1)
})

function contarPorTab(key) {
  if (key === 'ALL') return recetas.value.length
  if (key === 'PENDIENTES') return recetas.value.filter((r) => r.idEstadoReceta === 601).length
  if (key === 'PARCIALES') return recetas.value.filter((r) => r.idEstadoReceta === 602).length
  if (key === 'COMPLETADAS') return recetas.value.filter((r) => r.idEstadoReceta === 603).length
  return 0
}

const recetasFiltradas = computed(() => {
  let list = recetas.value
  if (filtroTab.value === 'PENDIENTES') {
    list = list.filter((r) => r.idEstadoReceta === 601 || (esPaciente.value && r.idEstadoReceta === 602))
  } else if (filtroTab.value === 'PARCIALES') {
    list = list.filter((r) => r.idEstadoReceta === 602)
  } else if (filtroTab.value === 'COMPLETADAS') {
    list = list.filter((r) => r.idEstadoReceta === 603)
  }

  if (busquedaRecetas.value) {
    const q = busquedaRecetas.value.toLowerCase()
    list = list.filter(
      (r) =>
        (r.nombrePaciente && r.nombrePaciente.toLowerCase().includes(q)) ||
        (r.nombreMedicamento && r.nombreMedicamento.toLowerCase().includes(q)) ||
        (r.nombreMedico && r.nombreMedico.toLowerCase().includes(q)) ||
        String(r.idReceta).includes(q)
    )
  }
  return list
})

const totalPaginasRecetas = computed(() => Math.max(1, Math.ceil(recetasFiltradas.value.length / tamanoRecetas)))
const recetasPaginadas = computed(() => {
  const ini = (paginaRecetas.value - 1) * tamanoRecetas
  return recetasFiltradas.value.slice(ini, ini + tamanoRecetas)
})

const medicamentosFiltrados = computed(() => {
  if (!busquedaMeds.value) return medicamentos.value
  const q = busquedaMeds.value.toLowerCase()
  return medicamentos.value.filter(
    (m) =>
      (m.nombre && m.nombre.toLowerCase().includes(q)) ||
      (m.categoria && m.categoria.toLowerCase().includes(q))
  )
})

const totalPaginasMeds = computed(() => Math.max(1, Math.ceil(medicamentosFiltrados.value.length / tamanoMeds)))
const medicamentosPaginados = computed(() => {
  const ini = (paginaMeds.value - 1) * tamanoMeds
  return medicamentosFiltrados.value.slice(ini, ini + tamanoMeds)
})

const form = reactive({
  idReceta: '',
  idMedicamento: '',
  cantidad: 1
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
    if (esPaciente.value) {
      const res = await api.get('/farmacia/mis-recetas')
      recetas.value = res.data || []
    } else if (esFarmaceutico.value) {
      const resRec = await api.get('/farmacia/recetas', { params: { estado: 'ALL' } })
      recetas.value = resRec.data || []
    } else {
      const [resRec, resMed] = await Promise.all([
        api.get('/farmacia/recetas', { params: { estado: 'ALL' } }),
        api.get('/farmacia/medicamentos')
      ])
      recetas.value = resRec.data || []
      medicamentos.value = resMed.data || []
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
    showAlert('info', 'Receta cargada', `Receta #${rec.idReceta} (${rec.nombreMedicamento}) lista para dispensar.`)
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
    showAlert('success', 'Dispensación realizada', res.data.mensaje)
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
