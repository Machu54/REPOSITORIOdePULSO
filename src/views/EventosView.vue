<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Eventos y Citas Médicas</h1>
        <p class="text-sm text-[#5C7678] mt-1">
          Agenda consultas médicas, seguimientos y alertas de salud.
        </p>
      </div>
      <button
        type="button"
        @click="abrirModal"
        class="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-white text-sm font-medium rounded-xl shadow-sm transition-colors cursor-pointer"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Nuevo Evento / Cita</span>
      </button>
    </div>

    <!-- Alertas -->
    <div
      v-if="mensajeEstado"
      :class="`p-4 rounded-xl text-sm font-medium flex items-center justify-between border ${
        esError
          ? 'bg-[#FDECEC] text-[#D64545] border-[#D64545]/30'
          : 'bg-[#E6F5EC] text-[#1F3B3D] border-[#3FA672]/30'
      }`"
    >
      <span>{{ mensajeEstado }}</span>
      <button
        type="button"
        @click="mensajeEstado = ''"
        class="p-1 rounded-lg text-[#5C7678] hover:text-[#1F3B3D] hover:bg-black/5 transition-colors ml-4 cursor-pointer"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Listado de Citas y Eventos -->
    <div class="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#DFE9E7] p-6">
      <div v-if="cargando" class="text-center py-8 text-[#5C7678] text-sm">
        Cargando eventos desde MongoDB...
      </div>
      <div v-else-if="eventos.length === 0" class="text-center py-8 text-[#5C7678] text-sm">
        No hay eventos ni citas agendadas todavía.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(item, idx) in eventos"
          :key="item.id || item._id || idx"
          class="p-5 border border-[#DFE9E7] rounded-xl bg-[#F4F8F7] hover:bg-[#FFFFFF] hover:shadow-sm transition-all space-y-3 flex flex-col justify-between"
        >
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span
                  class="text-xs font-semibold uppercase px-2.5 py-1 rounded-lg"
                  :class="badgeTipoClase(item.tipo)"
                >
                  {{ etiquetaTipo(item.tipo) }}
                </span>

                <span
                  v-if="etiquetaProximidad(item)"
                  class="text-xs font-bold px-2.5 py-1 rounded-lg"
                  :class="etiquetaProximidad(item).clase"
                >
                  {{ etiquetaProximidad(item).texto }}
                </span>
              </div>

              <button
                type="button"
                @click="eliminarEvento(item)"
                title="Eliminar evento"
                class="p-1.5 text-[#5C7678] hover:text-[#D64545] rounded-lg hover:bg-[#FDECEC] transition-colors cursor-pointer"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>

            <h3 class="font-bold text-[#1F3B3D] text-base">{{ item.titulo }}</h3>
            <p v-if="item.descripcion" class="text-sm text-[#5C7678] leading-relaxed">{{ item.descripcion }}</p>

            <!-- Fecha y Hora de la Cita -->
            <div class="pt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#1F3B3D]">
              <span class="inline-flex items-center gap-1.5 bg-[#FFFFFF] px-2.5 py-1 rounded-lg border border-[#DFE9E7]">
                <svg class="w-4 h-4 text-[#2D6E73] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                <span>{{ formatearFechaCita(item) }}</span>
              </span>
              <span
                v-if="item.hora_cita"
                class="inline-flex items-center gap-1.5 bg-[#FFFFFF] px-2.5 py-1 rounded-lg border border-[#DFE9E7]"
              >
                <svg class="w-4 h-4 text-[#2D6E73] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ item.hora_cita }} hrs</span>
              </span>
            </div>

            <!-- Ubicación con botón directo a Maps -->
            <div
              v-if="item.ubicacion"
              class="p-2.5 rounded-xl bg-[#E9F2F1] border border-[#DFE9E7] text-xs text-[#1F3B3D] flex items-center justify-between gap-2"
            >
              <p class="font-semibold truncate flex items-center gap-1.5">
                <svg class="w-4 h-4 text-[#2D6E73] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <span class="truncate">{{ item.ubicacion }}</span>
              </p>
              <a
                :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.ubicacion)}`"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 px-2.5 py-1.5 bg-[#2D6E73] hover:bg-[#1B494D] text-white font-semibold rounded-lg text-[11px] transition-colors"
              >
                Ver en Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Evento / Cita Médica -->
    <div
      v-if="mostrarModal"
      class="fixed inset-0 bg-[#0F1A1B]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      @click.self="cerrarModal"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-[#DFE9E7] max-h-[92vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-3">
          <h3 class="text-lg font-bold text-[#1F3B3D]">Agendar Evento / Cita Médica</h3>
          <button
            type="button"
            @click="cerrarModal"
            class="p-1 text-[#5C7678] hover:text-[#1F3B3D] rounded-lg transition-colors cursor-pointer"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarEvento" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
              Título del Evento o Cita <span class="text-[#D64545]">*</span>
            </label>
            <input
              v-model="form.titulo"
              type="text"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="Ej: Consulta Cardiólogo"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
              Tipo de Evento <span class="text-[#D64545]">*</span>
            </label>
            <select
              v-model="form.tipo"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              :class="form.tipo === '' ? 'text-[#5C7678]' : 'text-[#1F3B3D]'"
            >
              <option value="" disabled>Selecciona el tipo...</option>
              <option value="cita_medica" class="text-[#1F3B3D]">Cita Médica</option>
              <option value="alerta_medica" class="text-[#1F3B3D]">Alerta de Salud</option>
              <option value="seguimiento" class="text-[#1F3B3D]">Seguimiento Rutinario</option>
            </select>
          </div>

          <!-- Fecha (obligatoria) y Hora (opcional) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Fecha de la cita <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.fecha_cita"
                type="date"
                required
                class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Hora (opcional)
              </label>
              <input
                v-model="form.hora_cita"
                type="time"
                class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>
          </div>

          <!-- Ubicación simple (opcional) -->
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
              Ubicación / Consultorio (opcional)
            </label>
            <input
              v-model="form.ubicacion"
              type="text"
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="Ej: Hospital San Javier / Clínica 46 IMSS"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
              Descripción / Indicaciones (opcional)
            </label>
            <textarea
              v-model="form.descripcion"
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              rows="3"
              placeholder="Ej: Llevar estudios de sangre recientes..."
            ></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t border-[#DFE9E7]">
            <button
              type="button"
              @click="cerrarModal"
              class="px-4 py-2 text-sm font-medium text-[#5C7678] hover:text-[#1F3B3D] bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="cargandoGuardado"
              class="px-4 py-2 text-sm bg-[#2D6E73] text-white font-semibold rounded-xl hover:bg-[#1B494D] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {{ cargandoGuardado ? 'Guardando...' : 'Guardar Cita' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()

const eventos = ref([])
const cargando = ref(true)
const cargandoGuardado = ref(false)
const mostrarModal = ref(false)
const mensajeEstado = ref('')
const esError = ref(false)

const form = ref({
  titulo: '',
  descripcion: '',
  tipo: '',
  fecha_cita: '',
  hora_cita: '',
  ubicacion: ''
})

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

const abrirModal = () => {
  form.value = {
    titulo: '',
    descripcion: '',
    tipo: '',
    fecha_cita: '',
    hora_cita: '',
    ubicacion: ''
  }
  mostrarModal.value = true
}

const cerrarModal = () => {
  mostrarModal.value = false
}

const cargarEventos = async () => {
  cargando.value = true
  const email = obtenerEmailCuidador()
  try {
    const res = await api.get('/eventos', {
      headers: { 'x-user-email': email, 'Cache-Control': 'no-cache' }
    })
    eventos.value = Array.isArray(res.data) ? res.data : []
    verificarRecordatoriosCitas(eventos.value)
  } catch (err) {
    console.error('Error al cargar eventos:', err)
  } finally {
    cargando.value = false
  }
}

const verificarRecordatoriosCitas = (lista) => {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)

  const manana = new Date(hoy)
  manana.setDate(hoy.getDate() + 1)

  const hoyStr = hoy.toISOString().slice(0, 10)
  const mananaStr = manana.toISOString().slice(0, 10)

  lista.forEach((ev) => {
    const fechaCitaStr = ev.fecha_cita || (ev.fecha ? String(ev.fecha).slice(0, 10) : '')
    if (!fechaCitaStr) return

    const claveAviso = `aviso_cita_${ev.id || ev._id}_${fechaCitaStr}_${hoyStr}`
    if (sessionStorage.getItem(claveAviso)) return

    if (fechaCitaStr === hoyStr) {
      sessionStorage.setItem(claveAviso, '1')
      if (uiStore.addToast) {
        uiStore.addToast({
          tipo: 'error',
          titulo: '¡Cita Médica HOY!',
          mensaje: `${ev.titulo}${ev.hora_cita ? ` a las ${ev.hora_cita}` : ''}${ev.ubicacion ? ` en ${ev.ubicacion}` : ''}`
        })
      }
    } else if (fechaCitaStr === mananaStr) {
      sessionStorage.setItem(claveAviso, '1')
      if (uiStore.addToast) {
        uiStore.addToast({
          tipo: 'warning',
          titulo: 'Recordatorio: Cita Mañana',
          mensaje: `${ev.titulo} mañana${ev.hora_cita ? ` a las ${ev.hora_cita}` : ''}${ev.ubicacion ? ` en ${ev.ubicacion}` : ''}`
        })
      }
    }
  })
}

const guardarEvento = async () => {
  cargandoGuardado.value = true
  mensajeEstado.value = ''
  esError.value = false
  const email = obtenerEmailCuidador()

  const payload = {
    titulo: form.value.titulo.trim(),
    tipo: form.value.tipo,
    fecha_cita: form.value.fecha_cita,
    hora_cita: form.value.hora_cita || '',
    ubicacion: form.value.ubicacion.trim(),
    descripcion: form.value.descripcion.trim()
  }

  try {
    const res = await api.post('/eventos', payload, {
      headers: { 'x-user-email': email }
    })
    mensajeEstado.value = res.data.mensaje || 'Cita agendada exitosamente.'

    if (uiStore.addToast) {
      uiStore.addToast({
        tipo: 'success',
        titulo: 'Cita Agendada',
        mensaje: `${payload.titulo} (${payload.fecha_cita}${payload.hora_cita ? ` ${payload.hora_cita}` : ''})`
      })
    } else if (uiStore.mostrarToast) {
      uiStore.mostrarToast(`Nueva cita agendada: ${payload.titulo}`, 'alerta')
    }

    cerrarModal()
    await cargarEventos()
  } catch (err) {
    esError.value = true
    mensajeEstado.value = err.response?.data?.mensaje || 'Error al guardar el evento.'
  } finally {
    cargandoGuardado.value = false
  }
}

const eliminarEvento = async (item) => {
  const id = item.id || item._id
  if (!id) return
  const email = obtenerEmailCuidador()
  try {
    await api.delete(`/eventos/${id}`, {
      headers: { 'x-user-email': email }
    })
    mensajeEstado.value = 'Evento eliminado correctamente.'
    await cargarEventos()
  } catch (_) {
    esError.value = true
    mensajeEstado.value = 'No se pudo eliminar el evento.'
  }
}

const etiquetaTipo = (tipo) => {
  if (tipo === 'cita_medica') return 'Cita Médica'
  if (tipo === 'alerta_medica') return 'Alerta de Salud'
  if (tipo === 'seguimiento') return 'Seguimiento'
  return tipo || 'Evento'
}

const badgeTipoClase = (tipo) => {
  if (tipo === 'cita_medica') return 'text-[#2D6E73] bg-[#E9F2F1] border border-[#DFE9E7]'
  if (tipo === 'alerta_medica') return 'text-[#D64545] bg-[#FDECEC] border border-[#D64545]/30'
  return 'text-[#1F3B3D] bg-[#FFFFFF] border border-[#DFE9E7]'
}

const formatearFechaCita = (item) => {
  const f = item.fecha_cita || item.fecha
  if (!f) return 'Sin fecha'
  const soloFecha = String(f).slice(0, 10)
  const [y, m, d] = soloFecha.split('-')
  if (y && m && d) return `${d}/${m}/${y}`
  return soloFecha
}

const etiquetaProximidad = (item) => {
  const fechaCitaStr = item.fecha_cita || (item.fecha ? String(item.fecha).slice(0, 10) : '')
  if (!fechaCitaStr) return null

  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const manana = new Date(hoy)
  manana.setDate(hoy.getDate() + 1)

  const hoyStr = hoy.toISOString().slice(0, 10)
  const mananaStr = manana.toISOString().slice(0, 10)

  if (fechaCitaStr === hoyStr) {
    return { texto: '¡ES HOY!', clase: 'bg-[#FDECEC] text-[#D64545] border border-[#D64545]/30' }
  }
  if (fechaCitaStr === mananaStr) {
    return { texto: 'MAÑANA (1 día antes)', clase: 'bg-[#FFF4E0] text-[#F2A33A] border border-[#F2A33A]/30' }
  }
  return null
}

onMounted(() => {
  cargarEventos()
})
</script>