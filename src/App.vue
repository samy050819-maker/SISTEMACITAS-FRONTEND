<template>
  <Navbar>
    <RouterView />
  </Navbar>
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
