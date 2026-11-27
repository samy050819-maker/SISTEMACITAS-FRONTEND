<template>
  <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <span>👥</span> Administración de Usuarios y Personal
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Alta de Médicos, Farmacéuticos, Recepcionistas y Administradores, y control de estado de cuentas.
        </p>
      </div>

      <button
        @click="mostrarModalStaff = true"
        class="px-4 py-2.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 text-white text-sm font-semibold shadow-xs self-start"
      >
        + Registrar Personal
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

    <!-- Filtros -->
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <label class="text-xs font-semibold uppercase text-slate-600">Filtrar por Rol:</label>
        <select v-model="filtroRol" @change="cargarUsuarios" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white">
          <option value="">Todos los roles</option>
          <option v-for="r in roles" :key="r.idParametro" :value="r.idParametro">
            {{ r.valor }}
          </option>
        </select>
      </div>

      <input
        v-model="busqueda"
        type="text"
        placeholder="Buscar por nombre, usuario o documento..."
        class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm w-72"
      />
    </div>

    <!-- Tabla -->
    <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm text-slate-600">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th class="px-5 py-3.5">ID</th>
              <th class="px-5 py-3.5">Usuario</th>
              <th class="px-5 py-3.5">Nombre Completo</th>
              <th class="px-5 py-3.5">Identificación</th>
              <th class="px-5 py-3.5">Rol</th>
              <th class="px-5 py-3.5">Estado</th>
              <th class="px-5 py-3.5 text-right">Cambiar Estado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="cargando">
              <td colspan="7" class="px-6 py-8 text-center text-slate-400">Cargando usuarios...</td>
            </tr>
            <tr v-for="u in usuariosFiltrados" :key="u.idUsuario" class="hover:bg-slate-50/80">
              <td class="px-5 py-3.5 font-mono text-xs text-slate-900">#{{ u.idUsuario }}</td>
              <td class="px-5 py-3.5 font-mono text-xs font-semibold text-clinical-700">{{ u.usuario }}</td>
              <td class="px-5 py-3.5">
                <div class="font-semibold text-slate-800">{{ u.nombreCompleto }}</div>
                <div class="text-xs text-slate-400">{{ u.correo || '-' }}</div>
              </td>
              <td class="px-5 py-3.5 text-xs">
                <span v-if="u.numeroDocumento">{{ u.tipoDocumento }}: <strong>{{ u.numeroDocumento }}</strong></span>
                <span v-else class="text-slate-400 italic">Sin documento</span>
              </td>
              <td class="px-5 py-3.5 text-xs font-semibold">{{ u.rol }}</td>
              <td class="px-5 py-3.5">
                <span :class="estadoBadge(u.idEstado)" class="px-2 py-0.5 rounded-full text-xs font-semibold">
                  {{ u.estado }}
                </span>
              </td>
              <td class="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                <button
                  v-if="u.idEstado !== 201"
                  @click="cambiarEstado(u.idUsuario, 201)"
                  class="px-2 py-1 rounded border border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-medium"
                >
                  Activar
                </button>
                <button
                  v-if="u.idEstado === 201"
                  @click="cambiarEstado(u.idUsuario, 202)"
                  class="px-2 py-1 rounded border border-amber-300 text-amber-700 hover:bg-amber-50 text-xs font-medium"
                >
                  Inactivar
                </button>
                <button
                  v-if="u.idEstado !== 203"
                  @click="cambiarEstado(u.idUsuario, 203)"
                  class="px-2 py-1 rounded border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-medium"
                >
                  Bloquear
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Alta Staff -->
    <div v-if="mostrarModalStaff" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div class="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
        <div class="bg-clinical-700 px-6 py-4 text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Registrar Nuevo Personal (PKG_USUARIOS.PRC_REGISTRAR_STAFF)</h3>
          <button @click="mostrarModalStaff = false" class="text-white/80 hover:text-white">✕</button>
        </div>

        <form @submit.prevent="crearStaff" class="p-6 space-y-4 overflow-y-auto">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Rol *</label>
              <select v-model="staffForm.idEntidad" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option :value="102">Médico</option>
                <option :value="103">Farmacéutico</option>
                <option :value="105">Recepcionista</option>
                <option :value="104">Administrador</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Tipo Doc. *</label>
              <select v-model="staffForm.idTipoDocumento" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">{{ td.valor }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Número Doc. *</label>
              <input v-model="staffForm.numeroDocumento" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Nombres *</label>
              <input v-model="staffForm.nombres" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Apellidos *</label>
              <input v-model="staffForm.apellidos" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Correo</label>
              <input v-model="staffForm.correo" type="email" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Teléfono</label>
              <input v-model="staffForm.telefono" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <div v-if="staffForm.idEntidad === 102 || staffForm.idEntidad === 103" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Tarjeta Profesional *</label>
              <input v-model="staffForm.tarjetaProfesional" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div v-if="staffForm.idEntidad === 102">
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Especialidad *</label>
              <select v-model="staffForm.idEspecialidad" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option value="" disabled>-- Seleccione --</option>
                <option v-for="esp in especialidades" :key="esp.idEspecialidad" :value="esp.idEspecialidad">
                  {{ esp.nombre }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Usuario *</label>
              <input v-model="staffForm.usuario" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 uppercase mb-1">Contraseña * (mín. 6)</label>
              <input v-model="staffForm.contrasena" type="password" required minlength="6" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="mostrarModalStaff = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancelar</button>
            <button type="submit" :disabled="guardandoStaff" class="px-5 py-2 rounded-lg bg-clinical-600 text-white text-sm font-semibold">
              {{ guardandoStaff ? 'Creando...' : 'Crear Usuario' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import AlertBanner from '../components/AlertBanner.vue'

const usuarios = ref([])
const roles = ref([])
const tiposDocumento = ref([])
const especialidades = ref([])
const filtroRol = ref('')
const busqueda = ref('')
const cargando = ref(false)
const mostrarModalStaff = ref(false)
const guardandoStaff = ref(false)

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

const usuariosFiltrados = computed(() => {
  if (!busqueda.value) return usuarios.value
  const q = busqueda.value.toLowerCase()
  return usuarios.value.filter(
    (u) =>
      (u.usuario && u.usuario.toLowerCase().includes(q)) ||
      (u.nombreCompleto && u.nombreCompleto.toLowerCase().includes(q)) ||
      (u.numeroDocumento && u.numeroDocumento.toLowerCase().includes(q))
  )
})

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
    showAlert('success', 'Personal Registrado', `${res.data.mensaje} (ID Usuario #${res.data.idUsuario})`)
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
    showAlert('success', 'Estado Actualizado', res.data.mensaje)
    await cargarUsuarios()
  } catch (err) {
    handleError(err, 'Error al cambiar estado del usuario')
  }
}

function estadoBadge(idEstado) {
  switch (idEstado) {
    case 201: return 'bg-emerald-100 text-emerald-800'
    case 202: return 'bg-amber-100 text-amber-800'
    case 203: return 'bg-rose-100 text-rose-800'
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
