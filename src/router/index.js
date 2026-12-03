import { createRouter, createWebHistory } from 'vue-router'
import { isAuthenticated, userRole, defaultRouteForRole } from '../services/state'

import LoginView from '../views/LoginView.vue'
import RegistroView from '../views/RegistroView.vue'
import AgendarCitaView from '../views/AgendarCitaView.vue'
import GestionCitasView from '../views/GestionCitasView.vue'
import AgendasView from '../views/AgendasView.vue'
import HistoriaClinicaView from '../views/HistoriaClinicaView.vue'
import FarmaciaView from '../views/FarmaciaView.vue'
import FarmaciaInventarioView from '../views/FarmaciaInventarioView.vue'
import ReportesView from '../views/ReportesView.vue'
import DashboardView from '../views/DashboardView.vue'
import AuditoriaView from '../views/AuditoriaView.vue'
import AdminUsuariosView from '../views/AdminUsuariosView.vue'

const routes = [
  { path: '/', redirect: () => (isAuthenticated.value ? defaultRouteForRole(userRole.value) : '/login') },
  { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
  { path: '/registro', name: 'registro', component: RegistroView, meta: { public: true } },
  {
    path: '/agendar',
    name: 'agendar',
    component: AgendarCitaView,
    meta: { roles: ['PACIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'] }
  },
  {
    path: '/gestion',
    name: 'gestion',
    component: GestionCitasView,
    meta: { roles: ['PACIENTE', 'MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'] }
  },
  {
    path: '/agendas',
    name: 'agendas',
    component: AgendasView,
    meta: { roles: ['MEDICO', 'RECEPCIONISTA', 'ADMINISTRADOR'] }
  },
  {
    path: '/historias',
    name: 'historias',
    component: HistoriaClinicaView,
    meta: { roles: ['MEDICO', 'ADMINISTRADOR', 'PACIENTE'] }
  },
  {
    path: '/farmacia',
    name: 'farmacia',
    component: FarmaciaView,
    meta: { roles: ['FARMACEUTICO', 'ADMINISTRADOR', 'PACIENTE'] }
  },
  {
    path: '/inventario',
    name: 'inventario',
    component: FarmaciaInventarioView,
    meta: { roles: ['FARMACEUTICO'] }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { roles: ['ADMINISTRADOR'] }
  },
  {
    path: '/reportes',
    name: 'reportes',
    component: ReportesView,
    meta: { roles: ['ADMINISTRADOR'] }
  },
  {
    path: '/auditoria',
    name: 'auditoria',
    component: AuditoriaView,
    meta: { roles: ['ADMINISTRADOR'] }
  },
  {
    path: '/usuarios',
    name: 'usuarios',
    component: AdminUsuariosView,
    meta: { roles: ['ADMINISTRADOR'] }
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  if (to.meta.public) {
    if (isAuthenticated.value) {
      return defaultRouteForRole(userRole.value)
    }
    return true
  }

  if (!isAuthenticated.value) {
    return '/login'
  }

  if (to.meta.roles && !to.meta.roles.includes(userRole.value)) {
    return defaultRouteForRole(userRole.value)
  }

  return true
})

export default router
