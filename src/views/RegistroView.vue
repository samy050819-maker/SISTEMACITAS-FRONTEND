<template>
  <div class="flex-1 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
    <div class="w-full max-w-3xl">
      <!-- Top Return Link -->
      <div class="flex items-center justify-between mb-6">
        <RouterLink
          to="/login"
          class="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-sapphire-700 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span>Volver al inicio de sesión</span>
        </RouterLink>

        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-sapphire-700 via-sapphire-600 to-clinical-600 text-white flex items-center justify-center shadow-sm">
            <HeartPulse class="w-4 h-4" :stroke-width="2" aria-hidden="true" />
          </div>
          <span class="font-heading font-bold text-sm text-slate-900">MediCitas</span>
        </div>
      </div>

      <div class="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-bento">
        <!-- Header -->
        <div class="px-6 sm:px-8 py-6 border-b border-slate-200/80 bg-gradient-to-r from-sapphire-50/70 to-clinical-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-clinical-600">
              Registro de pacientes
            </span>
            <h1 class="font-heading text-2xl font-extrabold text-slate-900 mt-0.5 tracking-tight">
              Crea tu cuenta en MediCitas
            </h1>
            <p class="text-sm text-slate-500 mt-1">
              Completa tus datos para agendar citas y consultar tu historia clínica y recetas.
            </p>
          </div>
        </div>

        <form @submit.prevent="registrar" class="p-6 sm:p-8 space-y-7">
          <AlertBanner
            :visible="alert.visible"
            :type="alert.type"
            :title="alert.title"
            :message="alert.message"
            :oracle-code="alert.oracleCode"
            @close="alert.visible = false"
          />

          <!-- Sección 1: Identificación -->
          <section class="space-y-4">
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              <IdCard class="w-4 h-4 text-sapphire-600" aria-hidden="true" />
              <span>Identificación y datos personales</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="reg-tipo-doc" class="label-clinical">
                  Tipo de documento <span class="text-rose-600">*</span>
                </label>
                <select id="reg-tipo-doc" v-model="form.idTipoDocumento" required class="input-clinical">
                  <option value="" disabled>-- Seleccione --</option>
                  <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">
                    {{ td.valor }}
                  </option>
                </select>
              </div>

              <div>
                <label for="reg-num-doc" class="label-clinical">
                  Número de identificación <span class="text-rose-600">*</span>
                </label>
                <input
                  id="reg-num-doc"
                  v-model="form.numeroDocumento"
                  type="text"
                  required
                  maxlength="30"
                  placeholder="Ej. 1107414985"
                  class="input-clinical tabular-nums"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="reg-nombres" class="label-clinical">
                  Nombres <span class="text-rose-600">*</span>
                </label>
                <input
                  id="reg-nombres"
                  v-model="form.nombres"
                  type="text"
                  required
                  maxlength="50"
                  placeholder="Tus nombres"
                  class="input-clinical"
                />
              </div>
              <div>
                <label for="reg-apellidos" class="label-clinical">
                  Apellidos <span class="text-rose-600">*</span>
                </label>
                <input
                  id="reg-apellidos"
                  v-model="form.apellidos"
                  type="text"
                  required
                  maxlength="50"
                  placeholder="Tus apellidos"
                  class="input-clinical"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label for="reg-fecha-nac" class="label-clinical">Fecha de nacimiento</label>
                <input id="reg-fecha-nac" v-model="form.fechaNacimiento" type="date" class="input-clinical" />
              </div>
              <div>
                <label for="reg-genero" class="label-clinical">Género</label>
                <select id="reg-genero" v-model="form.idGenero" class="input-clinical">
                  <option value="">-- Opcional --</option>
                  <option v-for="g in generos" :key="g.idParametro" :value="g.idParametro">
                    {{ g.valor }}
                  </option>
                </select>
              </div>
              <div>
                <label for="reg-grupo" class="label-clinical">Grupo sanguíneo</label>
                <select id="reg-grupo" v-model="form.grupoSanguineo" class="input-clinical">
                  <option value="">-- Opcional --</option>
                  <option v-for="gs in ['O+','O-','A+','A-','B+','B-','AB+','AB-']" :key="gs" :value="gs">
                    {{ gs }}
                  </option>
                </select>
              </div>
            </div>
          </section>

          <!-- Sección 2: Contacto -->
          <section class="space-y-4">
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              <Mail class="w-4 h-4 text-sapphire-600" aria-hidden="true" />
              <span>Información de contacto</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="reg-correo" class="label-clinical">
                  Correo electrónico <span class="text-rose-600">*</span>
                </label>
                <input
                  id="reg-correo"
                  v-model="form.correo"
                  type="email"
                  required
                  maxlength="100"
                  placeholder="nombre@correo.com"
                  class="input-clinical"
                />
              </div>
              <div>
                <label for="reg-telefono" class="label-clinical">Teléfono</label>
                <input
                  id="reg-telefono"
                  v-model="form.telefono"
                  type="text"
                  maxlength="20"
                  placeholder="Ej. 3001234567"
                  class="input-clinical tabular-nums"
                />
              </div>
            </div>
          </section>

          <!-- Sección 3: Credenciales -->
          <section class="space-y-4">
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              <KeyRound class="w-4 h-4 text-sapphire-600" aria-hidden="true" />
              <span>Credenciales de acceso</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label for="reg-usuario" class="label-clinical">
                  Usuario de acceso <span class="text-rose-600">*</span>
                </label>
                <input
                  id="reg-usuario"
                  v-model="form.usuario"
                  type="text"
                  required
                  maxlength="50"
                  placeholder="Ej. maria.gomez"
                  class="input-clinical"
                />
              </div>

              <div>
                <label for="reg-pass" class="label-clinical">
                  Contraseña <span class="text-rose-600">*</span>
                  <span class="font-normal text-slate-400">(mín. 6)</span>
                </label>
                <div class="relative">
                  <input
                    id="reg-pass"
                    v-model="form.contrasena"
                    :type="mostrarPass ? 'text' : 'password'"
                    required
                    minlength="6"
                    class="input-clinical pr-9"
                  />
                  <button
                    type="button"
                    @click="mostrarPass = !mostrarPass"
                    class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    :aria-label="mostrarPass ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  >
                    <EyeOff v-if="mostrarPass" class="w-4 h-4" aria-hidden="true" />
                    <Eye v-else class="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <label for="reg-pass-confirm" class="label-clinical">
                  Confirmar contraseña <span class="text-rose-600">*</span>
                </label>
                <div class="relative">
                  <input
                    id="reg-pass-confirm"
                    v-model="confirmarContrasena"
                    :type="mostrarPassConfirm ? 'text' : 'password'"
                    required
                    minlength="6"
                    class="input-clinical pr-9"
                  />
                  <button
                    type="button"
                    @click="mostrarPassConfirm = !mostrarPassConfirm"
                    class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    :aria-label="mostrarPassConfirm ? 'Ocultar confirmación' : 'Mostrar confirmación'"
                  >
                    <EyeOff v-if="mostrarPassConfirm" class="w-4 h-4" aria-hidden="true" />
                    <Eye v-else class="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div class="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <RouterLink to="/login" class="btn-secondary">
              Cancelar
            </RouterLink>
            <button type="submit" :disabled="guardando" class="btn-primary px-6">
              <Loader2 v-if="guardando" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{{ guardando ? 'Creando cuenta...' : 'Crear cuenta de paciente' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  HeartPulse,
  IdCard,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-vue-next'
import api from '../services/api'
import { setSession, defaultRouteForRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'

const router = useRouter()
const tiposDocumento = ref([])
const generos = ref([])
const guardando = ref(false)
const confirmarContrasena = ref('')
const mostrarPass = ref(false)
const mostrarPassConfirm = ref(false)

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
    alert.title = 'Revisa tu contraseña'
    alert.message = 'Las contraseñas ingresadas no coinciden.'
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
    alert.title = 'No pudimos completar tu registro'
    alert.message = data?.mensaje || err.message || 'Verifica los datos ingresados e intenta de nuevo.'
    alert.oracleCode = data?.codigoOracle || null
    alert.visible = true
  } finally {
    guardando.value = false
  }
}
</script>
