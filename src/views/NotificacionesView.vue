<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Centro de Notificaciones</h1>
        <p class="text-sm text-gray-500 mt-1">
          Avisos de citas médicas, recordatorios y alertas de monitoreo.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-if="noLeidasCount > 0"
          type="button"
          @click="marcarTodasLeidas"
          class="px-3.5 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg transition cursor-pointer"
        >
          ✓ Marcar todas como leídas
        </button>

        <button
          type="button"
          @click="cargarNotificaciones"
          class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
        >
          ↻ Actualizar
        </button>
      </div>
    </div>

    <!-- Filtros rápidos -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        @click="filtroActual = 'todas'"
        :class="
          filtroActual === 'todas'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
        "
        class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
      >
        Todas ({{ notificaciones.length }})
      </button>

      <button
        type="button"
        @click="filtroActual = 'no_leidas'"
        :class="
          filtroActual === 'no_leidas'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
        "
        class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
      >
        No leídas ({{ noLeidasCount }})
      </button>

      <button
        type="button"
        @click="filtroActual = 'alertas'"
        :class="
          filtroActual === 'alertas'
            ? 'bg-red-600 text-white'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
        "
        class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
      >
        Alertas urgentes
      </button>
    </div>

    <!-- Alertas de estado -->
    <div
      v-if="mensajeEstado"
      :class="`p-4 rounded-lg text-sm flex items-center justify-between ${
        esError
          ? 'bg-red-50 text-red-700 border border-red-200'
          : 'bg-green-50 text-green-700 border border-green-200'
      }`"
    >
      <span>{{ mensajeEstado }}</span>
      <button type="button" @click="mensajeEstado = ''" class="font-bold ml-4 cursor-pointer">&times;</button>
    </div>

    <!-- Lista de Notificaciones -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div v-if="cargando" class="text-center py-8 text-gray-500 text-sm">
        Cargando notificaciones...
      </div>
      <div v-else-if="notificacionesFiltradas.length === 0" class="text-center py-10 text-gray-400 text-sm">
        No hay notificaciones en esta sección.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="(item, idx) in notificacionesFiltradas"
          :key="item.id || item._id || idx"
          @click="marcarUnaLeida(item)"
          :class="[
            'p-4 border rounded-xl flex items-start justify-between gap-4 transition cursor-pointer',
            item.leida
              ? 'bg-gray-50/70 border-gray-200/70'
              : item.tipo === 'alerta'
                ? 'bg-red-50/60 border-red-200'
                : 'bg-blue-50/60 border-blue-200'
          ]"
        >
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <span
              class="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0"
              :class="
                item.tipo === 'alerta'
                  ? 'bg-red-500'
                  : item.leida
                    ? 'bg-gray-300'
                    : 'bg-blue-600'
              "
            ></span>

            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-gray-900 text-sm">
                  {{ item.titulo || item.title || 'Alerta de Monitoreo' }}
                </span>
                <span
                  v-if="!item.leida"
                  class="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-md"
                >
                  NUEVA
                </span>
                <span
                  v-if="item.tipo === 'alerta'"
                  class="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-md uppercase"
                >
                  Urgente
                </span>
              </div>

              <p class="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                {{ item.mensaje || item.descripcion || 'Aviso registrado en el sistema.' }}
              </p>

              <div class="flex flex-wrap items-center gap-3 mt-2">
                <span class="text-[11px] text-gray-400">
                  {{ formatearFecha(item.fecha) }}
                </span>

                <a
                  v-if="item.ubicacion"
                  :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.ubicacion)}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  @click.stop
                  class="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  📍 Ver ubicación en Maps ↗
                </a>
              </div>
            </div>
          </div>

          <button
            type="button"
            @click.stop="eliminarNotificacion(item.id || item._id)"
            class="text-gray-400 hover:text-red-600 text-sm p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer shrink-0"
            title="Eliminar notificación"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '../services/api'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()

const notificaciones = ref([])
const cargando = ref(true)
const mensajeEstado = ref('')
const esError = ref(false)
const filtroActual = ref('todas')
let intervaloVista = null

const obtenerEmailCuidador = () => {
  try {
    const userJson = localStorage.getItem('user') || localStorage.getItem('usuario')
    if (userJson) {
      const parsed = JSON.parse(userJson)
      const mail = parsed.email || parsed.correo
      if (mail) return String(mail).trim().toLowerCase()
    }
  } catch (_) {}
  return localStorage.getItem('user_email') || ''
}

const noLeidasCount = computed(() => notificaciones.value.filter((n) => !n.leida).length)

const notificacionesFiltradas = computed(() => {
  if (filtroActual.value === 'no_leidas') {
    return notificaciones.value.filter((n) => !n.leida)
  }
  if (filtroActual.value === 'alertas') {
    return notificaciones.value.filter((n) => n.tipo === 'alerta')
  }
  return notificaciones.value
})

const cargarNotificaciones = async (silencioso = false) => {
  if (!silencioso) cargando.value = true
  const email = obtenerEmailCuidador()
  const eliminadas = new Set(JSON.parse(localStorage.getItem('pulso_notifs_eliminadas') || '[]'))

  try {
    const res = await api.get('/notificaciones', {
      headers: { 'x-user-email': email, 'Cache-Control': 'no-cache' }
    })
    const lista = Array.isArray(res.data) ? res.data : []
    notificaciones.value = lista.filter((n) => {
      if (n.eliminada) return false
      const id = String(n.id || n._id || '')
      const key = String(n.recordatorio_key || '')
      return !eliminadas.has(id) && !eliminadas.has(key)
    })
  } catch (err) {
    console.error('Error al cargar notificaciones:', err)
  } finally {
    cargando.value = false
  }
}

const marcarUnaLeida = async (item) => {
  if (item.leida) return
  const id = item.id || item._id
  if (!id) return
  item.leida = true
  try {
    await api.put(`/notificaciones/${id}/leer`)
  } catch (_) {}
}

const marcarTodasLeidas = async () => {
  const email = obtenerEmailCuidador()
  try {
    await api.put('/notificaciones/leer-todas', {}, { headers: { 'x-user-email': email } })
    notificaciones.value = notificaciones.value.map((n) => ({ ...n, leida: true }))
    mensajeEstado.value = 'Todas las notificaciones se marcaron como leídas.'
  } catch (_) {
    esError.value = true
    mensajeEstado.value = 'No se pudieron actualizar las notificaciones.'
  }
}

const eliminarNotificacion = async (id) => {
  if (!id) return
  const objetivo = notificaciones.value.find((n) => String(n.id || n._id) === String(id))
  const eliminadas = new Set(JSON.parse(localStorage.getItem('pulso_notifs_eliminadas') || '[]'))
  eliminadas.add(String(id))
  if (objetivo?.recordatorio_key) eliminadas.add(String(objetivo.recordatorio_key))
  localStorage.setItem('pulso_notifs_eliminadas', JSON.stringify([...eliminadas].slice(-150)))

  notificaciones.value = notificaciones.value.filter((n) => String(n.id || n._id) !== String(id))

  try {
    await api.delete(`/notificaciones/${id}`)
    mensajeEstado.value = 'Notificación eliminada correctamente.'
    if (uiStore.addToast) {
      uiStore.addToast({ tipo: 'success', titulo: 'Eliminada', mensaje: 'Notificación borrada.' })
    } else if (uiStore.mostrarToast) {
      uiStore.mostrarToast('Notificación eliminada', 'exito')
    }
  } catch (_) {
    esError.value = true
    mensajeEstado.value = 'Error al eliminar la notificación.'
  }
}

const formatearFecha = (f) => {
  if (!f) return ''
  try {
    return new Date(f).toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (_) {
    return f
  }
}

onMounted(() => {
  cargarNotificaciones()
  intervaloVista = setInterval(() => cargarNotificaciones(true), 5000)
})

onUnmounted(() => {
  if (intervaloVista) clearInterval(intervaloVista)
})
</script>