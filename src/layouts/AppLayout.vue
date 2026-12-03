<template>
  <div class="min-h-screen bg-gray-50/80 flex">
    <!-- Sidebar Responsiva -->
    <Sidebar />

    <!-- Área de Contenido Principal -->
    <div class="w-full lg:pl-72 flex flex-col flex-1 min-h-screen min-w-0">
      <!-- Navbar Superior Integrada al Flujo Vertical -->
      <Navbar class="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-200/80" />

      <!-- Contenido de las Vistas con transición fluida -->
      <main class="flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-7 overflow-y-auto">
        <div class="w-full">
          <router-view v-slot="{ Component, route }">
            <Transition name="pulso-page" mode="out-in">
              <component :is="Component" :key="route.path" />
            </Transition>
          </router-view>
        </div>
      </main>

      <Footer />
    </div>

    <!-- Notificaciones Toast Flotantes -->
    <ToastNotification />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Sidebar from '@/components/layout/Sidebar.vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import ToastNotification from '@/components/ui/ToastNotification.vue'
import { useUiStore } from '@/stores/ui'
import api from '@/services/api'

const uiStore = useUiStore()

const verificarNotificacionesMedicamentos = async () => {
  try {
    const res = await api.get('/medicamentos')
    const medicamentos = res.data?.data || res.data || []
    if (!Array.isArray(medicamentos) || medicamentos.length === 0) return

    const ahora = new Date()
    const diasSemana = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
    const diaHoy = diasSemana[ahora.getDay()]
    const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes()
    const hoyStr = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`

    medicamentos.forEach((med) => {
      const diasNorm = (med.dias || []).map((d) => String(d).toLowerCase())
      const aplicaHoy =
        diasNorm.length === 0 ||
        diasNorm.includes(diaHoy) ||
        diasNorm.includes('diario') ||
        diasNorm.includes('todos')

      const tomadasHoy = Array.isArray(med.tomas_historial?.[hoyStr])
        ? med.tomas_historial[hoyStr]
        : Array.isArray(med.horas_tomadas_hoy)
          ? med.horas_tomadas_hoy
          : []

      if (aplicaHoy && Array.isArray(med.horas)) {
        med.horas.forEach((horaStr) => {
          if (tomadasHoy.includes(horaStr)) return

          const [h, m] = String(horaStr).split(':').map(Number)
          if (!isNaN(h) && !isNaN(m)) {
            const minutosHora = h * 60 + m
            const dif = minutosHora - minutosAhora

            if (dif >= 0 && dif <= 30) {
              uiStore.addToast({
                tipo: 'error',
                titulo: 'Alerta: Próxima Toma',
                mensaje: `${med.nombre} ${med.dosis || ''} a las ${horaStr} (${dif === 0 ? 'Es hora' : 'en ' + dif + ' min'})`
              })
            } else if (dif > 30 && dif <= 60) {
              uiStore.addToast({
                tipo: 'warning',
                titulo: 'Recordatorio de Medicamento',
                mensaje: `${med.nombre} ${med.dosis || ''} a las ${horaStr} (en ${dif} min)`
              })
            }
          }
        })
      }
    })
  } catch (_) {}
}

onMounted(() => {
  verificarNotificacionesMedicamentos()
})
</script>

<style scoped>
.pulso-page-enter-active,
.pulso-page-leave-active {
  transition: opacity 0.22s cubic-bezier(0.4, 0, 0.2, 1),
              transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.pulso-page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.pulso-page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>