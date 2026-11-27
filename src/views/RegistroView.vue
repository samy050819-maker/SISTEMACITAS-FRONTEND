<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-clinical-50 via-slate-50 to-sky-100">
    <div class="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      <div class="bg-gradient-to-r from-clinical-700 to-clinical-600 px-8 py-5 text-white flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold">Registro de Paciente</h1>
          <p class="text-xs text-clinical-100">Crea tu cuenta para agendar citas y consultar tu historial clínico</p>
        </div>
        <RouterLink to="/login" class="text-xs bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg font-semibold transition">
          ← Ya tengo cuenta
        </RouterLink>
      </div>

      <form @submit.prevent="registrar" class="p-6 sm:p-8 space-y-5">
        <AlertBanner
          :visible="alert.visible"
          :type="alert.type"
          :title="alert.title"
          :message="alert.message"
          :oracle-code="alert.oracleCode"
          @close="alert.visible = false"
        />

        <!-- Identificación -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Tipo de Documento *
            </label>
            <select
              v-model="form.idTipoDocumento"
              required
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
            >
              <option value="" disabled>-- Seleccione --</option>
              <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">
                {{ td.valor }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Número de Identificación *
            </label>
            <input
              v-model="form.numeroDocumento"
              type="text"
              required
              maxlength="30"
              placeholder="Ej. 1107414985"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
        </div>

        <!-- Nombres y Apellidos -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Nombres *
            </label>
            <input
              v-model="form.nombres"
              type="text"
              required
              maxlength="50"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Apellidos *
            </label>
            <input
              v-model="form.apellidos"
              type="text"
              required
              maxlength="50"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
        </div>

        <!-- Datos demográficos -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Fecha de Nacimiento
            </label>
            <input
              v-model="form.fechaNacimiento"
              type="date"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Género
            </label>
            <select
              v-model="form.idGenero"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
            >
              <option value="">-- Opcional --</option>
              <option v-for="g in generos" :key="g.idParametro" :value="g.idParametro">
                {{ g.valor }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Grupo Sanguíneo
            </label>
            <select
              v-model="form.grupoSanguineo"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
            >
              <option value="">-- Opcional --</option>
              <option v-for="gs in ['O+','O-','A+','A-','B+','B-','AB+','AB-']" :key="gs" :value="gs">{{ gs }}</option>
            </select>
          </div>
        </div>

        <!-- Contacto -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Correo Electrónico *
            </label>
            <input
              v-model="form.correo"
              type="email"
              required
              maxlength="100"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Teléfono
            </label>
            <input
              v-model="form.telefono"
              type="text"
              maxlength="20"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
        </div>

        <!-- Credenciales -->
        <div class="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Usuario de Acceso *
            </label>
            <input
              v-model="form.usuario"
              type="text"
              required
              maxlength="50"
              placeholder="Ej. maria.gomez"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Contraseña * (mín. 6)
            </label>
            <input
              v-model="form.contrasena"
              type="password"
              required
              minlength="6"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Confirmar Contraseña *
            </label>
            <input
              v-model="confirmarContrasena"
              type="password"
              required
              minlength="6"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500"
            />
          </div>
        </div>

        <div class="pt-2 flex justify-end gap-3">
          <RouterLink
            to="/login"
            class="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
          >
            Cancelar
          </RouterLink>
          <button
            type="submit"
            :disabled="guardando"
            class="px-6 py-2.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm flex items-center gap-2"
          >
            <span v-if="guardando" class="animate-spin">⏳</span>
            <span>{{ guardando ? 'Registrando...' : 'Crear Cuenta' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { setSession, defaultRouteForRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const router = useRouter()
const tiposDocumento = ref([])
const generos = ref([])
const guardando = ref(false)
const confirmarContrasena = ref('')

const form = reactive({
  idTipoDocumento: 901,
  numeroDocumento: '',
  nombres: '',
  apellidos: '',
  fechaNacimiento: '',
  idGenero: '',
  grupoSanguineo: '',
  correo: '',
  telefono: '',
  usuario: '',
  contrasena: ''
})

const alert = reactive({
  visible: false,
  type: 'error',
  title: '',
  message: '',
  oracleCode: null
})

onMounted(async () => {
  try {
    const [resDoc, resGen] = await Promise.all([
      api.get('/parametros/TIPO_DOCUMENTO'),
      api.get('/parametros/GENERO')
    ])
    tiposDocumento.value = resDoc.data || []
    generos.value = resGen.data || []
  } catch {
    // non-blocking
  }
})

async function registrar() {
  alert.visible = false
  if (form.contrasena !== confirmarContrasena.value) {
    alert.title = 'Validación'
    alert.message = 'Las contraseñas no coinciden.'
    alert.oracleCode = null
    alert.visible = true
    return
  }

  guardando.value = true
  try {
    const payload = {
      ...form,
      idTipoDocumento: Number(form.idTipoDocumento),
      idGenero: form.idGenero ? Number(form.idGenero) : null,
      fechaNacimiento: form.fechaNacimiento || null,
      grupoSanguineo: form.grupoSanguineo || null
    }
    const res = await api.post('/auth/register', payload)
    setSession(res.data.token, res.data.usuario)
    router.push(defaultRouteForRole(res.data.usuario.rol))
  } catch (err) {
    const data = err.response?.data
    alert.title = 'Error al registrar paciente'
    alert.message = data?.mensaje || err.message || 'No se pudo completar el registro.'
    alert.oracleCode = data?.codigoOracle || null
    alert.visible = true
  } finally {
    guardando.value = false
  }
}
</script>
