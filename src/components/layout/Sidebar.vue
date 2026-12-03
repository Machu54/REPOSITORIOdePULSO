<template>
  <!-- Fondo oscuro (Backdrop) solo visible en móvil/tablet cuando el menú está abierto -->
  <div
    v-if="uiStore.sidebarAbierto"
    @click="uiStore.sidebarAbierto = false"
    class="fixed inset-0 z-30 bg-[#0F1A1B]/50 backdrop-blur-xs transition-opacity lg:hidden"
  ></div>

  <aside
    :class="`fixed inset-y-0 left-0 z-40 w-64 sm:w-72 bg-[#FFFFFF] border-r border-[#DFE9E7] flex flex-col transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
      uiStore.sidebarAbierto ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
    }`"
  >
    <!-- Header de Marca + Botón Cerrar en Móvil -->
    <div class="h-16 sm:h-20 shrink-0 flex items-center justify-between px-5 border-b border-[#DFE9E7]">
      <div class="flex items-center space-x-3">
        <img src="/gemini-svg.svg" alt="Pulso" class="w-9 h-9 object-contain" />
        <div>
          <span class="font-bold text-xl text-[#000000] tracking-tight leading-none block">Pulso</span>
          <span class="text-xs text-[#5C7678] font-medium block mt-1">Monitoreo de salud</span>
        </div>
      </div>

      <button
        @click="uiStore.sidebarAbierto = false"
        class="lg:hidden p-2 rounded-lg text-[#5C7678] hover:bg-[#E9F2F1] hover:text-[#1F3B3D] transition"
        aria-label="Cerrar menú"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Navegación -->
    <div class="flex-1 px-3.5 py-4 overflow-y-auto">
      <nav class="space-y-1" @click="cerrarEnMovil">
        <!-- Inicio -->
        <router-link to="/dashboard" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          <span>Inicio</span>
        </router-link>

        <!-- Perfil del paciente -->
        <router-link to="/usuarios" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <span>Perfil del paciente</span>
        </router-link>

        <!-- Dispositivos -->
        <router-link to="/dispositivos" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
          </svg>
          <span>Dispositivos</span>
        </router-link>

        <!-- Mediciones -->
        <router-link to="/mediciones" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
          <span>Mediciones</span>
        </router-link>

        <!-- Medicamentos -->
        <router-link to="/medicamentos" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Medicamentos</span>
        </router-link>

        <!-- Historial Médico -->
        <router-link to="/historial-medico" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
          </svg>
          <span>Historial Médico</span>
        </router-link>

        <!-- Contactos de Emergencia -->
        <router-link to="/contactos" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
          </svg>
          <span>Contactos de Emergencia</span>
        </router-link>

        <!-- Eventos -->
        <router-link to="/eventos" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <span>Eventos</span>
        </router-link>

        <!-- Archivos Médicos -->
        <router-link to="/archivos-medicos" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
          </svg>
          <span>Archivos Médicos</span>
        </router-link>

        <!-- Recetas Médicas -->
        <router-link to="/recetas" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          <span>Recetas Médicas</span>
        </router-link>

        <!-- Reportes -->
        <router-link to="/reportes" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
          <span>Reportes</span>
        </router-link>

        <!-- Chat Médico en Vivo -->
        <router-link to="/chat" class="item-link" active-class="item-link-active">
          <svg class="item-icon" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
          <span>Chat Médico en Vivo</span>
        </router-link>
      </nav>
    </div>

    <!-- Pie de Sidebar Dinámico -->
    <div class="p-3.5 shrink-0 border-t border-[#DFE9E7] bg-[#FFFFFF]">
      <div
        :class="[
          'p-3 border rounded-xl transition-colors',
          hayDispositivoActivo
            ? 'bg-[#E6F5EC] border-[#3FA672]/30'
            : 'bg-[#F4F8F7] border-[#DFE9E7]'
        ]"
      >
        <div class="flex items-center space-x-2">
          <span
            :class="[
              'w-2.5 h-2.5 rounded-full shrink-0',
              hayDispositivoActivo ? 'bg-[#3FA672] animate-pulse' : 'bg-[#5C7678]/50'
            ]"
          ></span>
          <span class="text-xs font-bold text-[#1F3B3D]">
            {{ hayDispositivoActivo ? 'Dispositivo conectado' : 'Sin dispositivos vinculados' }}
          </span>
        </div>
        <p
          :class="[
            'text-[11px] font-medium mt-1 pl-4',
            hayDispositivoActivo ? 'text-[#3FA672]' : 'text-[#5C7678]'
          ]"
        >
          {{ hayDispositivoActivo ? textoUltimaSync : 'Vincula tu smartwatch en Dispositivos' }}
        </p>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useUiStore } from '../../stores/ui'
import api from '@/services/api'

const uiStore = useUiStore()
const hayDispositivoActivo = ref(false)
const textoUltimaSync = ref('')
let timerEstado = null

const verificarEstadoDispositivos = async () => {
  try {
    const res = await api.get('/mediciones')
    const lista = res.data?.data || res.data || []
    if (Array.isArray(lista) && lista.length > 0) {
      const ultima = lista[lista.length - 1]
      hayDispositivoActivo.value = true
      textoUltimaSync.value = ultima.fecha_hora ? `Última lectura: ${ultima.fecha_hora}` : 'Sincronizado con el servidor'
    } else {
      hayDispositivoActivo.value = false
      textoUltimaSync.value = ''
    }
  } catch (_) {
    hayDispositivoActivo.value = false
  }
}

const cerrarEnMovil = () => {
  if (window.innerWidth < 1024) {
    uiStore.sidebarAbierto = false
  }
}

onMounted(() => {
  verificarEstadoDispositivos()
  timerEstado = setInterval(verificarEstadoDispositivos, 10000)
})

onUnmounted(() => {
  if (timerEstado) clearInterval(timerEstado)
})
</script>

<style scoped>
.item-link {
  @apply flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#5C7678] hover:bg-[#E9F2F1] hover:text-[#1F3B3D] transition-all duration-150;
}
.item-link-active {
  @apply bg-[#2D6E73] text-white font-semibold shadow-sm shadow-[#2D6E73]/25 hover:bg-[#1B494D] hover:text-white;
}
.item-icon {
  @apply w-5 h-5 shrink-0;
}
</style>