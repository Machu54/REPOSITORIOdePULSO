<template>
  <header class="h-16 sm:h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
    <!-- Izquierda: Botón menú móvil + Título -->
    <div class="flex items-center gap-3">
      <button
        type="button"
        @click="uiStore.sidebarAbierto = !uiStore.sidebarAbierto"
        class="lg:hidden p-2 rounded-lg text-[#5C7678] hover:text-[#1F3B3D] hover:bg-[#E9F2F1] transition-colors cursor-pointer"
        aria-label="Abrir menú"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <h1 class="text-base sm:text-lg font-bold text-[#1F3B3D] tracking-tight">
        Monitoreo de Salud
      </h1>
    </div>

    <!-- Derecha: Campana de Notificaciones + Menú Desplegable de Perfil -->
    <div class="flex items-center gap-3 sm:gap-4">
      <!-- NOTIFICACIONES -->
      <div class="relative" ref="dropdownRef">
        <button
          type="button"
          @click="toggleMenu"
          class="relative w-11 h-11 rounded-xl bg-[#F4F8F7] hover:bg-[#E9F2F1] border border-[#DFE9E7] flex items-center justify-center text-[#1F3B3D] hover:text-[#2D6E73] transition-colors cursor-pointer"
          aria-label="Notificaciones"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>

          <span
            v-if="noLeidasCount > 0"
            class="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#D64545] text-white text-[11px] font-bold flex items-center justify-center shadow-sm"
          >
            {{ noLeidasCount > 99 ? '99+' : noLeidasCount }}
          </span>
        </button>

        <Transition name="slide-fade">
          <div
            v-if="mostrarMenu"
            class="absolute right-0 mt-3 w-80 sm:w-96 bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#DFE9E7] overflow-hidden z-50"
          >
            <div class="px-4 py-3.5 border-b border-[#DFE9E7] flex items-center justify-between bg-[#F4F8F7]">
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-bold text-[#1F3B3D]">Notificaciones</h3>
                <span
                  v-if="noLeidasCount > 0"
                  class="text-[10px] font-bold bg-[#FDECEC] text-[#D64545] border border-[#D64545]/30 px-2 py-0.5 rounded-full"
                >
                  {{ noLeidasCount }} nuevas
                </span>
              </div>

              <div class="flex items-center gap-3">
                <button
                  v-if="noLeidasCount > 0"
                  type="button"
                  @click="marcarTodasLeidas"
                  class="text-[11px] font-semibold text-[#5C7678] hover:text-[#2D6E73] transition-colors cursor-pointer"
                >
                  Leer todas
                </button>
                <router-link
                  to="/notificaciones"
                  @click="mostrarMenu = false"
                  class="text-xs font-bold text-[#2D6E73] hover:text-[#1B494D] transition-colors"
                >
                  Ver todas
                </router-link>
              </div>
            </div>

            <TransitionGroup
              v-if="notificaciones.length > 0"
              name="slide-fade"
              tag="div"
              class="max-h-80 overflow-y-auto divide-y divide-[#DFE9E7]"
            >
              <div
                v-for="(item, index) in notificaciones"
                :key="item.recordatorio_key || item.id || item._id || index"
                @click="abrirNotificacion(item)"
                class="flex items-start gap-3 px-4 py-3.5 hover:bg-[#E9F2F1]/60 transition-colors cursor-pointer"
                :class="!item.leida ? 'bg-[#E9F2F1]/40' : ''"
              >
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  :class="iconoModuloClase(item)"
                >
                  <!-- Icono Medicamentos -->
                  <svg
                    v-if="obtenerTipoModulo(item) === 'medicamentos'"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 20.5L20.5 10.5a4.95 4.95 0 10-7-7l-10 10a4.95 4.95 0 107 7z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8.5 8.5l7 7" />
                  </svg>

                  <!-- Icono Citas / Eventos -->
                  <svg
                    v-else-if="obtenerTipoModulo(item) === 'citas'"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>

                  <!-- Icono Mediciones / Alerta Vital -->
                  <svg
                    v-else-if="obtenerTipoModulo(item) === 'mediciones'"
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>

                  <!-- Icono Notificación General -->
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                  </svg>
                </div>

                <div class="flex-1 min-w-0">
                  <p class="text-xs font-bold text-[#1F3B3D] leading-snug">
                    {{ limpiarEmojisTexto(item.titulo) }}
                  </p>
                  <p class="text-xs text-[#5C7678] mt-0.5 line-clamp-2">
                    {{ item.mensaje }}
                  </p>
                  <span class="text-[11px] text-[#5C7678]/80 mt-1 block">
                    {{ formatearHora(item.fecha) }}
                  </span>
                </div>

                <button
                  type="button"
                  @click.stop="eliminarNotificacion(item, index)"
                  class="w-7 h-7 rounded-lg text-[#5C7678] hover:bg-[#FDECEC] hover:text-[#D64545] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  title="Eliminar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </TransitionGroup>

            <div
              v-else
              class="py-10 px-4 flex flex-col items-center justify-center text-[#5C7678] gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-[#5C7678]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.143 17.082a24.248 24.248 0 003.844.148m-3.844-.148a23.856 23.856 0 01-5.455-1.31 8.964 8.964 0 002.3-5.542m3.155 6.852a3 3 0 005.667 1.97m1.965-2.277L21 21m-4.225-4.225a23.81 23.81 0 003.536-1.003A8.967 8.967 0 0118 9.75V9A6 6 0 006.53 6.53m10.245 10.245L6.53 6.53M3 3l3.53 3.53" />
              </svg>
              <p class="text-xs font-medium">Sin notificaciones</p>
            </div>
          </div>
        </Transition>
      </div>

      <div class="h-7 w-px bg-[#DFE9E7] hidden sm:block"></div>

      <!-- MENÚ DESPLEGABLE DE PERFIL Y CONFIGURACIÓN -->
      <div class="relative" ref="perfilDropdownRef">
        <button
          type="button"
          @click="toggleMenuPerfil"
          class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#E9F2F1] border border-transparent hover:border-[#DFE9E7] transition-colors cursor-pointer"
          aria-label="Menú de configuración del perfil"
        >
          <div class="h-9 w-9 rounded-full bg-[#2D6E73] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
            {{ inicialesUsuario }}
          </div>
          <div class="hidden sm:block text-left leading-tight">
            <p class="text-xs font-bold text-[#1F3B3D]">{{ nombreUsuario }}</p>
            <p class="text-[11px] text-[#5C7678]">{{ emailUsuario }}</p>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4 text-[#5C7678] hidden sm:block transition-transform duration-200"
            :class="{ 'rotate-180': mostrarMenuPerfil }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <Transition name="slide-fade">
          <div
            v-if="mostrarMenuPerfil"
            class="absolute right-0 mt-3 w-64 bg-[#FFFFFF] rounded-2xl shadow-xl border border-[#DFE9E7] overflow-hidden z-50"
          >
            <!-- Cabecera del usuario -->
            <div class="px-4 py-3.5 bg-[#F4F8F7] border-b border-[#DFE9E7]">
              <p class="text-xs font-bold text-[#1F3B3D] truncate">{{ nombreUsuario }}</p>
              <p class="text-[11px] text-[#5C7678] truncate mt-0.5">{{ emailUsuario }}</p>
            </div>

            <!-- Opciones de Configuración -->
            <div class="p-1.5 space-y-0.5">
              <router-link
                to="/configuracion"
                @click="mostrarMenuPerfil = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#1F3B3D] hover:bg-[#E9F2F1] hover:text-[#2D6E73] transition-colors"
              >
                <span class="w-7 h-7 rounded-lg bg-[#E9F2F1] text-[#2D6E73] flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </span>
                <div>
                  <p class="font-bold">Configuración de Perfil</p>
                  <p class="text-[10px] text-[#5C7678] font-normal">Datos personales y contraseña</p>
                </div>
              </router-link>

              <router-link
                to="/contactos"
                @click="mostrarMenuPerfil = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#1F3B3D] hover:bg-[#E9F2F1] hover:text-[#2D6E73] transition-colors"
              >
                <span class="w-7 h-7 rounded-lg bg-[#FDECEC] text-[#D64545] flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                </span>
                <div>
                  <p class="font-bold">Contactos de Emergencia</p>
                  <p class="text-[10px] text-[#5C7678] font-normal">Alertas WhatsApp y cuidadores</p>
                </div>
              </router-link>

              <router-link
                to="/notificaciones"
                @click="mostrarMenuPerfil = false"
                class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#1F3B3D] hover:bg-[#E9F2F1] hover:text-[#2D6E73] transition-colors"
              >
                <span class="w-7 h-7 rounded-lg bg-[#FFF4E0] text-[#F2A33A] flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <div>
                  <p class="font-bold">Centro de Notificaciones</p>
                  <p class="text-[10px] text-[#5C7678] font-normal">Historial de avisos y alertas</p>
                </div>
              </router-link>
            </div>

            <!-- Cerrar Sesión -->
            <div class="p-1.5 border-t border-[#DFE9E7]">
              <button
                type="button"
                @click="cerrarSesion"
                class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#D64545] hover:bg-[#FDECEC] transition-colors cursor-pointer"
              >
                <span class="w-7 h-7 rounded-lg bg-[#FDECEC] text-[#D64545] flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                </span>
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const uiStore = useUiStore()
const authStore = useAuthStore()

const mostrarMenu = ref(false)
const dropdownRef = ref(null)
const mostrarMenuPerfil = ref(false)
const perfilDropdownRef = ref(null)

const notificaciones = ref([])
let intervaloSync = null
let sincronizandoAhora = false

const notificationAudio = new Audio('/notificacion.mp3')

const idsNotificadosEnSesion = new Set(
  JSON.parse(localStorage.getItem('pulso_notifs_vistas') || '[]')
)
const idsEliminadosLocal = new Set(
  JSON.parse(localStorage.getItem('pulso_notifs_eliminadas') || '[]')
)

const nombreUsuario = computed(
  () => authStore.usuario?.nombre || authStore.usuario?.name || 'Usuario Pulso'
)
const emailUsuario = computed(
  () => authStore.usuario?.email || authStore.usuario?.correo || ''
)
const inicialesUsuario = computed(() => {
  const partes = nombreUsuario.value.trim().split(/\s+/)
  return partes.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'UP'
})

const noLeidasCount = computed(
  () => notificaciones.value.filter((n) => !n.leida).length
)

const limpiarEmojisTexto = (texto) => {
  if (!texto) return ''
  return String(texto)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .trim()
}

const reproducirSonido = () => {
  try {
    notificationAudio.currentTime = 0
    notificationAudio.play().catch(() => {})
  } catch (_) {}
}

const lanzarAlertaVisual = (tipo, titulo, mensaje) => {
  const tituloLimpio = limpiarEmojisTexto(titulo)
  if (typeof uiStore.addToast === 'function') {
    uiStore.addToast({ tipo, titulo: tituloLimpio, mensaje })
  } else if (typeof uiStore.mostrarToast === 'function') {
    uiStore.mostrarToast(
      `${tituloLimpio}: ${mensaje}`,
      tipo === 'error' ? 'alerta' : 'exito'
    )
  }
}

const sincronizarNotificacionesCompletas = async () => {
  if (sincronizandoAhora || !emailUsuario.value) return
  sincronizandoAhora = true

  const headers = {
    'Cache-Control': 'no-cache',
    'x-user-email': emailUsuario.value
  }

  try {
    const resNotifs = await api.get('/notificaciones', { headers })
    const deMongo = Array.isArray(resNotifs.data) ? resNotifs.data : []

    const clavesVistas = new Set()
    const unicas = []

    for (const item of deMongo) {
      if (item.eliminada) continue

      const idDoc = String(item.id || item._id || '')
      const keyDoc = String(item.recordatorio_key || '')
      const idUnico = keyDoc || idDoc || `${item.titulo}_${item.mensaje}`

      if (
        (idDoc && idsEliminadosLocal.has(idDoc)) ||
        (keyDoc && idsEliminadosLocal.has(keyDoc))
      ) {
        continue
      }

      if (!clavesVistas.has(idUnico)) {
        clavesVistas.add(idUnico)
        unicas.push(item)

        if (!item.leida && idUnico && !idsNotificadosEnSesion.has(idUnico)) {
          idsNotificadosEnSesion.add(idUnico)
          localStorage.setItem(
            'pulso_notifs_vistas',
            JSON.stringify([...idsNotificadosEnSesion].slice(-100))
          )
          reproducirSonido()
          lanzarAlertaVisual(
            item.tipo === 'alerta' ? 'error' : 'warning',
            item.titulo,
            item.mensaje
          )
        }
      }
    }

    notificaciones.value = unicas
  } catch (_) {
  } finally {
    sincronizandoAhora = false
  }
}

const toggleMenu = () => {
  mostrarMenu.value = !mostrarMenu.value
  if (mostrarMenu.value) {
    mostrarMenuPerfil.value = false
    sincronizarNotificacionesCompletas()
  }
}

const toggleMenuPerfil = () => {
  mostrarMenuPerfil.value = !mostrarMenuPerfil.value
  if (mostrarMenuPerfil.value) {
    mostrarMenu.value = false
  }
}

const obtenerTipoModulo = (item) => {
  const titulo = String(item.titulo || '').toLowerCase()
  const modulo = String(item.modulo || '').toLowerCase()

  if (
    modulo === 'medicamentos' ||
    titulo.includes('medicamento') ||
    titulo.includes('dosis') ||
    titulo.includes('toma')
  ) {
    return 'medicamentos'
  }

  if (
    modulo === 'citas' ||
    modulo === 'eventos' ||
    titulo.includes('cita') ||
    titulo.includes('consulta') ||
    titulo.includes('recordatorio') ||
    titulo.includes('evento')
  ) {
    return 'citas'
  }

  if (
    modulo === 'mediciones' ||
    titulo.includes('alerta') ||
    titulo.includes('medición') ||
    titulo.includes('medicion') ||
    titulo.includes('presión') ||
    titulo.includes('presion') ||
    titulo.includes('ritmo') ||
    titulo.includes('glucosa')
  ) {
    return 'mediciones'
  }

  return 'general'
}

const abrirNotificacion = async (item) => {
  mostrarMenu.value = false
  item.leida = true
  const id = String(item.id || item._id || '')
  if (id) {
    api.put(`/notificaciones/${id}/leer`).catch(() => {})
  }

  const tipoModulo = obtenerTipoModulo(item)
  if (tipoModulo === 'medicamentos') {
    router.push('/medicamentos')
  } else if (tipoModulo === 'citas') {
    router.push('/eventos')
  } else if (tipoModulo === 'mediciones') {
    router.push('/mediciones')
  } else {
    router.push('/notificaciones')
  }
}

const marcarTodasLeidas = async () => {
  notificaciones.value.forEach((n) => {
    n.leida = true
  })
  try {
    await api.put('/notificaciones/leer-todas')
  } catch (_) {}
}

const eliminarNotificacion = async (item, index) => {
  const id = String(item.id || item._id || '')
  const key = String(item.recordatorio_key || '')

  if (id) idsEliminadosLocal.add(id)
  if (key) idsEliminadosLocal.add(key)
  localStorage.setItem(
    'pulso_notifs_eliminadas',
    JSON.stringify([...idsEliminadosLocal].slice(-150))
  )

  notificaciones.value.splice(index, 1)

  if (id) {
    try {
      await api.delete(`/notificaciones/${id}`)
    } catch (_) {}
  }
}

const iconoModuloClase = (item) => {
  if (item.tipo === 'alerta') return 'bg-[#FDECEC] text-[#D64545]'
  if (item.modulo === 'medicamentos') return 'bg-[#E6F5EC] text-[#3FA672]'
  if (item.modulo === 'citas') return 'bg-[#E9F2F1] text-[#2D6E73]'
  return 'bg-[#FFF4E0] text-[#F2A33A]'
}

const formatearHora = (fechaIso) => {
  if (!fechaIso) return 'Ahora'
  try {
    return new Date(fechaIso).toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (_) {
    return 'Ahora'
  }
}

const cerrarAlHacerClicFuera = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    mostrarMenu.value = false
  }
  if (perfilDropdownRef.value && !perfilDropdownRef.value.contains(event.target)) {
    mostrarMenuPerfil.value = false
  }
}

const cerrarSesion = async () => {
  mostrarMenuPerfil.value = false
  mostrarMenu.value = false

  if (intervaloSync) {
    clearInterval(intervaloSync)
    intervaloSync = null
  }
  notificaciones.value = []

  try {
    await api.post('/cerrar-sesion')
  } catch (_) {}

  ;['token', 'auth_token', 'user', 'usuario', 'user_email', 'pulso_notifs_vistas'].forEach((k) => {
    localStorage.removeItem(k)
  })

  try {
    if (typeof authStore.logout === 'function') {
      authStore.logout()
    } else if (typeof authStore.cerrarSesion === 'function') {
      authStore.cerrarSesion()
    }
  } catch (_) {}

  try {
    if ('usuario' in authStore) authStore.usuario = null
    if ('user' in authStore) authStore.user = null
    if ('token' in authStore) authStore.token = null
    if ('estaAutenticado' in authStore && typeof authStore.estaAutenticado === 'boolean') {
      authStore.estaAutenticado = false
    }
  } catch (_) {}

  await router.replace('/login')
}

onMounted(() => {
  sincronizarNotificacionesCompletas()
  intervaloSync = setInterval(sincronizarNotificacionesCompletas, 5000)
  window.addEventListener('focus', sincronizarNotificacionesCompletas)
  document.addEventListener('click', cerrarAlHacerClicFuera)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
  window.removeEventListener('focus', sincronizarNotificacionesCompletas)
  document.removeEventListener('click', cerrarAlHacerClicFuera)
})
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.25s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.2s ease-in;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
.slide-fade-move {
  transition: all 0.25s ease;
}
</style>