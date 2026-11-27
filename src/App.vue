<template>
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-800">
    <Navbar />

    <main class="flex-1">
      <RouterView />
    </main>

    <footer class="bg-white border-t border-slate-200 py-5 text-center text-xs text-slate-500">
      <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>
          Sistema de Gestión de Citas Médicas &copy; 2026 — Oracle 21c XE PL/SQL + Spring Boot + Vue 3
        </p>
        <p class="font-mono text-[11px] text-slate-400">
          Seguridad JWT + VPD Oracle (CLIENT_IDENTIFIER)
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Navbar from './components/Navbar.vue'
import api from './services/api'
import { authToken, setSession, clearSession } from './services/state'

onMounted(async () => {
  if (authToken.value) {
    try {
      const res = await api.get('/auth/me')
      setSession(authToken.value, res.data)
    } catch {
      clearSession()
    }
  }
})
</script>
