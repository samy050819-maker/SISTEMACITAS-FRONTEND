<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-clinical-50 via-slate-50 to-sky-100">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      <div class="bg-gradient-to-r from-clinical-700 to-clinical-600 px-8 py-6 text-white">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-2xl font-bold">+</div>
          <div>
            <h1 class="text-xl font-bold">MediCitas</h1>
            <p class="text-xs text-clinical-100">Ingreso al Sistema de Gestión Médica</p>
          </div>
        </div>
      </div>

      <form @submit.prevent="iniciarSesion" class="p-8 space-y-5">
        <AlertBanner
          :visible="alert.visible"
          :type="alert.type"
          :title="alert.title"
          :message="alert.message"
          :oracle-code="alert.oracleCode"
          @close="alert.visible = false"
        />

        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Usuario o Número de Identificación *
          </label>
          <input
            v-model="form.identificador"
            type="text"
            required
            autocomplete="username"
            placeholder="Ej. 1107414985 o dra.luz.cardona"
            class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500 focus:border-clinical-500"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Tipo de Documento (opcional si ingresa con documento)
          </label>
          <select
            v-model="form.idTipoDocumento"
            class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-clinical-500"
          >
            <option value="">Detectar automáticamente / Usuario</option>
            <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">
              {{ td.valor }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Contraseña *
          </label>
          <input
            v-model="form.contrasena"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-clinical-500 focus:border-clinical-500"
          />
        </div>

        <button
          type="submit"
          :disabled="cargando"
          class="w-full py-2.5 rounded-lg bg-clinical-600 hover:bg-clinical-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
        >
          <span v-if="cargando" class="animate-spin">⏳</span>
          <span>{{ cargando ? 'Verificando credenciales...' : 'Iniciar Sesión' }}</span>
        </button>

        <div class="pt-3 border-t border-slate-100 text-center text-xs text-slate-600">
          ¿Eres paciente nuevo?
          <RouterLink to="/registro" class="text-clinical-700 font-semibold hover:underline ml-1">
            Regístrate aquí
          </RouterLink>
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
const cargando = ref(false)

const form = reactive({
  identificador: '',
  idTipoDocumento: '',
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
    const res = await api.get('/parametros/TIPO_DOCUMENTO')
    tiposDocumento.value = res.data || []
  } catch {
    // non-blocking
  }
})

async function iniciarSesion() {
  cargando.value = true
  alert.visible = false
  try {
    const payload = {
      identificador: form.identificador.trim(),
      idTipoDocumento: form.idTipoDocumento ? Number(form.idTipoDocumento) : null,
      contrasena: form.contrasena
    }
    const res = await api.post('/auth/login', payload)
    setSession(res.data.token, res.data.usuario)
    router.push(defaultRouteForRole(res.data.usuario.rol))
  } catch (err) {
    const data = err.response?.data
    alert.title = 'Error de Autenticación'
    alert.message = data?.mensaje || err.message || 'No fue posible iniciar sesión.'
    alert.oracleCode = data?.codigoOracle || null
    alert.visible = true
  } finally {
    cargando.value = false
  }
}
</script>
