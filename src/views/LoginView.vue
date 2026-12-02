<template>
  <div class="flex-1 min-h-screen ambient-bg text-slate-800 flex items-center justify-center p-4 sm:p-6 lg:p-10">
    <main class="w-full max-w-[1140px] bg-white rounded-3xl shadow-bento overflow-hidden flex flex-col lg:flex-row border border-slate-100 transition-all duration-300">
      <!-- Left Sapphire & Indigo Mesh Brand Panel -->
      <section class="hidden lg:flex lg:w-1/2 panel-mesh-gradient text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <!-- Top Brand & Status Badge -->
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-8">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
                <HeartPulse class="w-6 h-6 text-blue-300" :stroke-width="2.2" aria-hidden="true" />
              </div>
              <div>
                <span class="font-heading text-2xl font-bold tracking-tight text-white block leading-tight">MediCitas</span>
                <span class="text-[10px] font-extrabold tracking-widest text-indigo-300 uppercase block">
                  Gestión Clínica
                </span>
              </div>
            </div>

            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-pill text-xs font-medium text-blue-200">
              <span class="w-2 h-2 rounded-full bg-blue-400 animate-pulse" aria-hidden="true"></span>
              <span>v2.4 Online</span>
            </div>
          </div>

          <!-- Tech Stack Indicator Pill -->
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-950/60 border border-indigo-400/30 text-xs text-indigo-200 mb-6 font-mono">
            <Zap class="w-3.5 h-3.5 text-blue-400" :stroke-width="2" aria-hidden="true" />
            <span>Proyecto PL/SQL + Vue.js &amp; Tailwind</span>
          </div>

          <!-- Value Proposition Headline -->
          <h1 class="font-heading text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight mb-4">
            Una agenda más humana,<br />
            una clínica
            <span class="text-blue-300 underline decoration-indigo-400/50 decoration-wavy decoration-2">más eficiente.</span>
          </h1>

          <p class="text-slate-300 text-sm xl:text-base leading-relaxed max-w-md font-normal mb-8">
            Centraliza citas médicas, historial clínico digital, recetas y despacho farmacéutico en una experiencia unificada y segura.
          </p>

          <!-- Bento Mini-Cards: Core Features -->
          <div class="space-y-3.5 max-w-md">
            <div class="glass-pill p-3.5 rounded-2xl flex items-start gap-4 transition duration-200">
              <div class="p-2.5 rounded-xl bg-blue-500/20 text-blue-300 shrink-0 mt-0.5 border border-blue-400/20">
                <Calendar class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-white tracking-wide">Citas sin fricción</h2>
                <p class="text-xs text-slate-300 mt-0.5 leading-snug">
                  Agenda, reprograma y cancela con disponibilidad en tiempo real y sincronización médica.
                </p>
              </div>
            </div>

            <div class="glass-pill p-3.5 rounded-2xl flex items-start gap-4 transition duration-200">
              <div class="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0 mt-0.5 border border-indigo-400/20">
                <FileText class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-white tracking-wide">Historia clínica completa</h2>
                <p class="text-xs text-slate-300 mt-0.5 leading-snug">
                  Consulta, diagnóstico, órdenes de laboratorio y recetas digitales en un solo expediente seguro.
                </p>
              </div>
            </div>

            <div class="glass-pill p-3.5 rounded-2xl flex items-start gap-4 transition duration-200">
              <div class="p-2.5 rounded-xl bg-violet-500/20 text-violet-300 shrink-0 mt-0.5 border border-violet-400/20">
                <ShieldCheck class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-white tracking-wide">Auditoría transparente</h2>
                <p class="text-xs text-slate-300 mt-0.5 leading-snug">
                  Trazabilidad inmutable de cada acción con respaldo normativo para el equipo de calidad.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Left Panel Footer -->
        <div class="relative z-10 pt-8 mt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>Universidad del Valle • 2026</span>
          <span class="flex items-center gap-1.5 text-blue-300 font-medium">
            <span class="w-1.5 h-1.5 rounded-full bg-blue-400" aria-hidden="true"></span>
            Portal Clínico Certificado
          </span>
        </div>
      </section>

      <!-- Right Auth Form Panel -->
      <section class="w-full lg:w-1/2 p-7 sm:p-10 lg:p-14 bg-white flex flex-col justify-between">
        <div>
          <!-- Mobile Brand -->
          <div class="flex lg:hidden items-center justify-center gap-3 mb-7">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sapphire-600 to-clinical-600 text-white flex items-center justify-center shadow-sm">
              <HeartPulse class="w-5 h-5" :stroke-width="2" aria-hidden="true" />
            </div>
            <div>
              <span class="font-heading text-xl font-bold text-slate-900 block leading-none">MediCitas</span>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-clinical-600">Gestión Clínica</span>
            </div>
          </div>

          <!-- Form Header -->
          <header class="mb-6">
            <span class="text-[11px] font-bold tracking-widest text-clinical-600 uppercase mb-1 block">
              Bienvenido de nuevo
            </span>
            <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Inicia sesión en MediCitas
            </h2>
            <p class="text-slate-500 text-sm mt-1.5">
              Ingresa con tu usuario institucional o número de documento asignado.
            </p>
          </header>

          <AlertBanner
            :visible="alert.visible"
            :type="alert.type"
            :title="alert.title"
            :message="alert.message"
            :oracle-code="alert.oracleCode"
            @close="alert.visible = false"
          />

          <DemoRolePicker v-if="mostrarAccesosDemo" @select="rellenarCredencialesDemo" />

          <form @submit.prevent="iniciarSesion" class="space-y-4">
            <!-- Field: Usuario o ID -->
            <div>
              <label for="login-identificador" class="label-clinical">
                Usuario o número de identificación <span class="text-rose-500">*</span>
              </label>
              <div class="relative">
                <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="login-identificador"
                  v-model="form.identificador"
                  type="text"
                  required
                  autocomplete="username"
                  placeholder="Ej. 1107414985 o admin.medicitas"
                  class="input-clinical pl-10"
                />
              </div>
            </div>

            <!-- Field: Tipo de Documento -->
            <div>
              <label for="login-tipo-doc" class="label-clinical">
                Tipo de documento
                <span class="font-normal text-slate-400">(opcional)</span>
              </label>
              <div class="relative">
                <IdCard class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <select
                  id="login-tipo-doc"
                  v-model="form.idTipoDocumento"
                  class="input-clinical pl-10 pr-9 appearance-none cursor-pointer"
                >
                  <option value="">Detectar automáticamente / Usuario</option>
                  <option v-for="td in tiposDocumento" :key="td.idParametro" :value="td.idParametro">
                    {{ td.valor }}
                  </option>
                </select>
                <ChevronDown class="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>
            </div>

            <!-- Field: Contraseña -->
            <div>
              <label for="login-password" class="label-clinical">
                Contraseña <span class="text-rose-500">*</span>
              </label>
              <div class="relative">
                <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="login-password"
                  v-model="form.contrasena"
                  :type="mostrarContrasena ? 'text' : 'password'"
                  required
                  autocomplete="current-password"
                  placeholder="Ingresa tu contraseña"
                  class="input-clinical pl-10 pr-11"
                />
                <button
                  type="button"
                  @click="mostrarContrasena = !mostrarContrasena"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
                  :aria-label="mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                >
                  <EyeOff v-if="mostrarContrasena" class="w-4 h-4" aria-hidden="true" />
                  <Eye v-else class="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <!-- Options: Recordarme & Register Link -->
            <div class="flex items-center justify-between text-xs pt-1">
              <label class="flex items-center gap-2 cursor-pointer text-slate-600 font-medium select-none">
                <input
                  v-model="recordarme"
                  type="checkbox"
                  class="w-4 h-4 rounded text-sapphire-600 border-slate-300 focus:ring-sapphire-500 focus:ring-offset-0 cursor-pointer"
                />
                <span>Recordarme</span>
              </label>
              <RouterLink to="/registro" class="font-semibold text-clinical-600 hover:text-clinical-800 hover:underline transition">
                ¿Paciente nuevo? Regístrate
              </RouterLink>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="cargando"
              class="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sapphire-600 via-clinical-600 to-violet-600 hover:from-sapphire-700 hover:via-clinical-700 hover:to-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-glow-sapphire hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 group active:scale-[0.99]"
            >
              <Loader2 v-if="cargando" class="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{{ cargando ? 'Verificando credenciales...' : 'Ingresar al portal' }}</span>
              <ArrowRight
                v-if="!cargando"
                class="w-4 h-4 transform group-hover:translate-x-1 transition duration-150"
                aria-hidden="true"
              />
            </button>
          </form>
        </div>

        <!-- Compliance & Security Assurance Footer -->
        <footer class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
          <ShieldCheck class="w-4 h-4 text-clinical-600 shrink-0" aria-hidden="true" />
          <span>Acceso clínico cifrado de extremo a extremo • Cumplimiento HIPAA &amp; Ley Estatutaria de Salud</span>
        </footer>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  HeartPulse,
  Zap,
  Calendar,
  FileText,
  ShieldCheck,
  User,
  IdCard,
  ChevronDown,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight
} from 'lucide-vue-next'
import api from '../services/api'
import { setSession, defaultRouteForRole } from '../services/state'
import AlertBanner from '../components/AlertBanner.vue'
import DemoRolePicker from '../components/DemoRolePicker.vue'

const REMEMBER_KEY = 'medicitas_remember_ident'

const router = useRouter()
const mostrarAccesosDemo = import.meta.env.DEV
const tiposDocumento = ref([])
const cargando = ref(false)
const mostrarContrasena = ref(false)
const recordarme = ref(Boolean(localStorage.getItem(REMEMBER_KEY)))

const form = reactive({
  identificador: localStorage.getItem(REMEMBER_KEY) || '',
  idTipoDocumento: '',
  contrasena: ''
})

function rellenarCredencialesDemo({ identificador, contrasena }) {
  form.identificador = identificador
  form.idTipoDocumento = ''
  form.contrasena = contrasena
  alert.visible = false
}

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
    const identificadorLimpio = form.identificador.trim()
    if (recordarme.value) {
      localStorage.setItem(REMEMBER_KEY, identificadorLimpio)
    } else {
      localStorage.removeItem(REMEMBER_KEY)
    }

    const payload = {
      identificador: identificadorLimpio,
      idTipoDocumento: form.idTipoDocumento ? Number(form.idTipoDocumento) : null,
      contrasena: form.contrasena
    }
    const res = await api.post('/auth/login', payload)
    setSession(res.data.token, res.data.usuario)
    router.push(defaultRouteForRole(res.data.usuario.rol))
  } catch (err) {
    const data = err.response?.data
    alert.title = 'No pudimos iniciar sesión'
    alert.message = data?.mensaje || err.message || 'Verifica tus credenciales e intenta nuevamente.'
    alert.oracleCode = data?.codigoOracle || null
    alert.visible = true
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.panel-mesh-gradient {
  background: linear-gradient(145deg, #0f172a 0%, #1e1b4b 35%, #1e3a8a 70%, #172554 100%);
  position: relative;
}

.panel-mesh-gradient::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.3) 0%, transparent 60%),
    radial-gradient(circle at 85% 75%, rgba(59, 130, 246, 0.28) 0%, transparent 55%);
  pointer-events: none;
}

.glass-pill {
  background: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.glass-pill:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(147, 197, 253, 0.35);
}
</style>
