<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Eventos y Citas Médicas</h1>
        <p class="text-sm text-[#5C7678] mt-1">
          Agenda consultas médicas, seguimientos y alertas de salud.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <div class="inline-flex rounded-xl bg-[#FFFFFF] p-1 border border-[#DFE9E7] shadow-2xs">
          <button
            type="button"
            @click="vistaCalendario = true"
            :class="[
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
              vistaCalendario ? 'bg-[#2D6E73] text-white' : 'text-[#5C7678] hover:text-[#1F3B3D]'
            ]"
          >
            Calendario
          </button>
          <button
            type="button"
            @click="vistaCalendario = false; fechaSeleccionada = ''"
            :class="[
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
              !vistaCalendario ? 'bg-[#2D6E73] text-white' : 'text-[#5C7678] hover:text-[#1F3B3D]'
            ]"
          >
            Todos ({{ eventos.length }})
          </button>
        </div>

        <button
          type="button"
          :disabled="cargando || cargandoGuardado"
          @click="abrirModal(fechaSeleccionada)"
          class="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] disabled:opacity-50 text-white text-sm font-medium rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>Nuevo Evento / Cita</span>
        </button>
      </div>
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

    <!-- Calendario de Citas -->
    <div v-if="vistaCalendario" class="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#DFE9E7] p-6">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="cambiarMes(-1)"
            class="p-2 rounded-xl border border-[#DFE9E7] text-[#1F3B3D] hover:bg-[#F4F8F7] transition-colors cursor-pointer"
            title="Mes anterior"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h2 class="text-base sm:text-lg font-bold text-[#1F3B3D] capitalize px-2">
            {{ tituloMesActual }}
          </h2>
          <button
            type="button"
            @click="cambiarMes(1)"
            class="p-2 rounded-xl border border-[#DFE9E7] text-[#1F3B3D] hover:bg-[#F4F8F7] transition-colors cursor-pointer"
            title="Mes siguiente"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            v-if="fechaSeleccionada"
            type="button"
            @click="fechaSeleccionada = ''"
            class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#F4F8F7] text-[#5C7678] hover:text-[#1F3B3D] border border-[#DFE9E7] cursor-pointer"
          >
            Ver todos
          </button>
          <button
            type="button"
            @click="irAHoy"
            class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#E9F2F1] text-[#2D6E73] hover:bg-[#2D6E73] hover:text-white transition-colors cursor-pointer"
          >
            Hoy
          </button>
        </div>
      </div>

      <div class="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#5C7678] uppercase pb-2">
        <div v-for="dia in diasSemana" :key="dia">{{ dia }}</div>
      </div>

      <div class="grid grid-cols-7 gap-1.5">
        <button
          v-for="celda in celdasCalendario"
          :key="celda.fechaStr"
          type="button"
          @click="seleccionarDia(celda.fechaStr)"
          :class="[
            'min-h-[68px] sm:min-h-[82px] p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer',
            !celda.esMesActual ? 'opacity-40 bg-[#F4F8F7]/50 border-transparent' : 'bg-[#F4F8F7] border-[#DFE9E7] hover:bg-[#E9F2F1]/70',
            fechaSeleccionada === celda.fechaStr ? '!bg-[#2D6E73] !text-white !border-[#2D6E73] shadow-sm' : '',
            celda.esHoy && fechaSeleccionada !== celda.fechaStr ? 'ring-2 ring-[#2D6E73]/50 bg-[#FFFFFF]' : ''
          ]"
        >
          <div class="flex items-center justify-between w-full">
            <span
              :class="[
                'text-xs font-bold',
                fechaSeleccionada === celda.fechaStr ? 'text-white' : (celda.esHoy ? 'text-[#2D6E73]' : 'text-[#1F3B3D]')
              ]"
            >
              {{ celda.numeroDia }}
            </span>
            <span
              v-if="celda.eventosDia.length > 0"
              :class="[
                'text-[10px] font-bold px-1.5 rounded-full',
                fechaSeleccionada === celda.fechaStr ? 'bg-white text-[#2D6E73]' : 'bg-[#2D6E73] text-white'
              ]"
            >
              {{ celda.eventosDia.length }}
            </span>
          </div>

          <div v-if="celda.eventosDia.length > 0" class="space-y-0.5 mt-1 w-full overflow-hidden">
            <p
              v-for="ev in celda.eventosDia.slice(0, 2)"
              :key="ev.id || ev._id"
              :class="[
                'text-[10px] font-medium truncate rounded px-1',
                fechaSeleccionada === celda.fechaStr
                  ? 'bg-white/20 text-white'
                  : (ev.tipo === 'alerta_medica' ? 'bg-[#FDECEC] text-[#D64545]' : 'bg-[#E9F2F1] text-[#1F3B3D]')
              ]"
            >
              {{ ev.hora_cita ? `${ev.hora_cita} ` : '' }}{{ ev.titulo }}
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- Listado de Citas y Eventos -->
    <div class="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#DFE9E7] p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-base font-bold text-[#1F3B3D]">
          {{ fechaSeleccionada ? `Eventos del ${formatearFechaCita({ fecha_cita: fechaSeleccionada })}` : 'Citas y Eventos' }}
        </h2>
        <button
          v-if="fechaSeleccionada"
          type="button"
          @click="abrirModal(fechaSeleccionada)"
          class="text-xs font-bold text-[#2D6E73] hover:underline cursor-pointer"
        >
          + Agendar en esta fecha
        </button>
      </div>

      <div v-if="cargando" class="text-center py-8 text-[#5C7678] text-sm">
        Cargando eventos desde MongoDB...
      </div>
      <div v-else-if="eventosMostrados.length === 0" class="text-center py-8 text-[#5C7678] text-sm">
        {{ fechaSeleccionada ? 'No hay citas agendadas para este día.' : 'No hay eventos ni citas agendadas todavía.' }}
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(item, idx) in eventosMostrados"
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
      @click.self="!cargandoGuardado && cerrarModal()"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-[#DFE9E7] max-h-[92vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-3">
          <h3 class="text-lg font-bold text-[#1F3B3D]">Agendar Evento / Cita Médica</h3>
          <button
            type="button"
            :disabled="cargandoGuardado"
            @click="cerrarModal"
            class="p-1 text-[#5C7678] hover:text-[#1F3B3D] rounded-lg transition-colors cursor-pointer"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarEvento" class="space-y-3.5">
          <p v-if="errorGuardado" role="alert" class="p-3 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-xs font-semibold text-[#D64545]">
            {{ errorGuardado }}
          </p>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
              Título del Evento o Cita <span class="text-[#D64545]">*</span>
            </label>
            <input
              v-model="form.titulo"
              @input="errorGuardado = ''"
              type="text"
              required
              maxlength="150"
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
              @change="errorGuardado = ''"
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

          <!-- Fecha (obligatoria) y Hora (obligatoria si es cita médica) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Fecha de la cita <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.fecha_cita"
                @change="errorGuardado = ''"
                type="date"
                required
                class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Hora
                <span v-if="form.tipo === 'cita_medica'" class="text-[#D64545]">*</span>
                <span v-else class="text-[#5C7678] font-normal">(opcional)</span>
              </label>
              <input
                v-model="form.hora_cita"
                @change="errorGuardado = ''"
                type="time"
                :required="form.tipo === 'cita_medica'"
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
              maxlength="2000"
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              rows="3"
              placeholder="Ej: Llevar estudios de sangre recientes..."
            ></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t border-[#DFE9E7]">
            <button
              type="button"
              :disabled="cargandoGuardado"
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const auth = useAuthStore()
const uiStore = useUiStore()

const eventos = ref([])
const cargando = ref(true)
const cargandoGuardado = ref(false)
const mostrarModal = ref(false)
const mensajeEstado = ref('')
const esError = ref(false)
const errorGuardado = ref('')

// Calendario mensual
const vistaCalendario = ref(true)
const mesActual = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const fechaSeleccionada = ref('')
const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

let intervaloSync = null

const form = ref({
  titulo: '',
  descripcion: '',
  tipo: '',
  fecha_cita: '',
  hora_cita: '',
  ubicacion: ''
})

// Normalización para detectar eventos duplicados
const normalizarTexto = (txt) =>
  String(txt || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')

const normalizarHora = (hora) => String(hora || '').trim().slice(0, 5)

const obtenerId = (ev) => String(ev?.id || ev?._id || '')

const obtenerFechaSoloDia = (ev) => {
  const f = ev?.fecha_cita || ev?.fecha
  return f ? String(f).slice(0, 10) : ''
}

const claveFirmaEvento = (ev) => {
  const titulo = normalizarTexto(ev?.titulo)
  const fecha = obtenerFechaSoloDia(ev)
  const hora = normalizarHora(ev?.hora_cita)
  return `${titulo}|${fecha}|${hora}`
}

const deduplicarEventos = (lista) => {
  const idsVistos = new Set()
  const firmasVistas = new Set()
  const limpios = []

  for (const ev of lista) {
    if (!ev || typeof ev !== 'object') continue
    const id = obtenerId(ev)
    const firma = claveFirmaEvento(ev)

    if (id && idsVistos.has(id)) continue
    if (firma !== '||' && firmasVistas.has(firma)) continue

    if (id) idsVistos.add(id)
    if (firma !== '||') firmasVistas.add(firma)
    limpios.push(ev)
  }
  return limpios
}

const buscarEventoDuplicado = (tituloInput, fechaInput, horaInput) => {
  const tituloNorm = normalizarTexto(tituloInput)
  const fechaNorm = String(fechaInput || '').slice(0, 10)
  const horaNorm = normalizarHora(horaInput)

  return eventos.value.find((ev) => {
    const evTitulo = normalizarTexto(ev.titulo)
    const evFecha = obtenerFechaSoloDia(ev)
    const evHora = normalizarHora(ev.hora_cita)

    if (evFecha !== fechaNorm) return false

    // Mismo evento (mismo título y fecha, y misma hora o sin hora)
    if (evTitulo === tituloNorm && evHora === horaNorm) {
      return { motivo: 'mismo_evento', existente: ev }
    }

    // Empalme exacto de fecha y hora con otro evento
    if (horaNorm && evHora && horaNorm === evHora) {
      return { motivo: 'misma_hora', existente: ev }
    }

    return false
  })
}

const fechaLocalYYYYMMDD = (date = new Date()) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const tituloMesActual = computed(() =>
  mesActual.value.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
)

const cambiarMes = (delta) => {
  mesActual.value = new Date(mesActual.value.getFullYear(), mesActual.value.getMonth() + delta, 1)
}

const irAHoy = () => {
  const hoy = new Date()
  mesActual.value = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  fechaSeleccionada.value = fechaLocalYYYYMMDD(hoy)
}

const seleccionarDia = (fechaStr) => {
  fechaSeleccionada.value = fechaSeleccionada.value === fechaStr ? '' : fechaStr
}

const celdasCalendario = computed(() => {
  const year = mesActual.value.getFullYear()
  const month = mesActual.value.getMonth()
  const primerDiaSemana = new Date(year, month, 1).getDay()
  const hoyStr = fechaLocalYYYYMMDD(new Date())

  const mapaEventos = new Map()
  for (const ev of eventos.value) {
    const f = obtenerFechaSoloDia(ev)
    if (!f) continue
    if (!mapaEventos.has(f)) mapaEventos.set(f, [])
    mapaEventos.get(f).push(ev)
  }

  const celdas = []
  for (let i = 0; i < 42; i++) {
    const fecha = new Date(year, month, 1 - primerDiaSemana + i)
    const fechaStr = fechaLocalYYYYMMDD(fecha)
    celdas.push({
      fechaStr,
      numeroDia: fecha.getDate(),
      esMesActual: fecha.getMonth() === month,
      esHoy: fechaStr === hoyStr,
      eventosDia: mapaEventos.get(fechaStr) || []
    })
  }
  return celdas
})

const eventosMostrados = computed(() => {
  if (!fechaSeleccionada.value) return eventos.value
  return eventos.value.filter((ev) => obtenerFechaSoloDia(ev) === fechaSeleccionada.value)
})

const obtenerEmailCuidador = () => {
  if (auth.usuario?.email) return String(auth.usuario.email).trim().toLowerCase()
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

const abrirModal = (fechaPre = '') => {
  errorGuardado.value = ''
  form.value = {
    titulo: '',
    descripcion: '',
    tipo: '',
    fecha_cita: typeof fechaPre === 'string' ? fechaPre : '',
    hora_cita: '',
    ubicacion: ''
  }
  mostrarModal.value = true
}

const cerrarModal = () => {
  errorGuardado.value = ''
  mostrarModal.value = false
}

const cargarEventos = async (silencioso = false) => {
  if (!silencioso) cargando.value = true
  const email = obtenerEmailCuidador()
  try {
    const res = await api.get('/eventos', {
      headers: { 'x-user-email': email, 'Cache-Control': 'no-cache' }
    })
    const raw = Array.isArray(res.data) ? res.data : (res.data?.data ?? [])
    const lista = deduplicarEventos(raw)

    if (JSON.stringify(eventos.value) !== JSON.stringify(lista)) {
      eventos.value = lista
    }
    verificarRecordatoriosCitas(lista)
  } catch (err) {
    console.error('Error al cargar eventos:', err)
    if (!silencioso) {
      esError.value = true
      mensajeEstado.value = 'No se pudieron cargar los eventos.'
    }
  } finally {
    if (!silencioso) cargando.value = false
  }
}

const verificarRecordatoriosCitas = (lista) => {
  const ahora = new Date()
  const hoy = new Date(ahora)
  hoy.setHours(0, 0, 0, 0)

  const manana = new Date(hoy)
  manana.setDate(hoy.getDate() + 1)

  const hoyStr = fechaLocalYYYYMMDD(hoy)
  const mananaStr = fechaLocalYYYYMMDD(manana)

  lista.forEach((ev) => {
    const fechaCitaStr = ev.fecha_cita || (ev.fecha ? String(ev.fecha).slice(0, 10) : '')
    if (!fechaCitaStr) return

    const claveAviso = `aviso_cita_${obtenerId(ev)}_${fechaCitaStr}_${hoyStr}`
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
          titulo: 'Recordatorio: Cita Mañana (24 hrs)',
          mensaje: `${ev.titulo} mañana${ev.hora_cita ? ` a las ${ev.hora_cita}` : ''}${ev.ubicacion ? ` en ${ev.ubicacion}` : ''}`
        })
      }
    }
  })
}

const guardarEvento = async () => {
  if (cargandoGuardado.value) return
  errorGuardado.value = ''
  mensajeEstado.value = ''
  esError.value = false

  const payload = {
    titulo: form.value.titulo.trim(),
    tipo: form.value.tipo,
    fecha_cita: form.value.fecha_cita,
    hora_cita: form.value.hora_cita || '',
    ubicacion: form.value.ubicacion.trim(),
    descripcion: form.value.descripcion.trim()
  }

  // Validación estricta anti-duplicados antes de enviar
  const duplicado = buscarEventoDuplicado(payload.titulo, payload.fecha_cita, payload.hora_cita)
  if (duplicado) {
    const horaTexto = payload.hora_cita ? ` a las ${payload.hora_cita} hrs` : ''
    errorGuardado.value =
      normalizarTexto(duplicado.titulo) === normalizarTexto(payload.titulo)
        ? `Ya existe "${duplicado.titulo}" agendado para el ${formatearFechaCita(duplicado)}${horaTexto}.`
        : `Ya tienes otro evento ("${duplicado.titulo}") agendado el ${formatearFechaCita(duplicado)}${horaTexto}.`
    return
  }

  cargandoGuardado.value = true
  const email = obtenerEmailCuidador()

  try {
    const res = await api.post('/eventos', payload, {
      headers: { 'x-user-email': email }
    })

    const creado = res.data?.evento || res.data?.data
    if (creado && obtenerId(creado)) {
      eventos.value = deduplicarEventos([creado, ...eventos.value])
    } else {
      await cargarEventos(true)
    }

    mensajeEstado.value = res.data.mensaje || 'Cita agendada exitosamente.'

    if (uiStore.addToast) {
      uiStore.addToast({
        tipo: 'success',
        titulo: 'Cita Agendada',
        mensaje: `${payload.titulo} (${payload.fecha_cita}${payload.hora_cita ? ` ${payload.hora_cita}` : ''})`
      })

      if (payload.hora_cita) {
        const fechaHoraCita = new Date(`${payload.fecha_cita}T${payload.hora_cita}:00`)
        const diffMinutos = Math.round((fechaHoraCita.getTime() - Date.now()) / 60000)
        if (diffMinutos > 0 && diffMinutos <= 1440) {
          uiStore.addToast({
            tipo: 'warning',
            titulo: 'Recordatorio: Cita en menos de 24 hrs',
            mensaje: `${payload.titulo} el ${payload.fecha_cita} a las ${payload.hora_cita} hrs`
          })
        }
      }
    } else if (uiStore.mostrarToast) {
      uiStore.mostrarToast(`Nueva cita agendada: ${payload.titulo}`, 'alerta')
    }

    cerrarModal()
  } catch (err) {
    errorGuardado.value =
      Object.values(err.response?.data?.errors ?? {}).flat()[0] ||
      err.response?.data?.mensaje ||
      'Error al guardar el evento.'
  } finally {
    cargandoGuardado.value = false
  }
}

const eliminarEvento = async (item) => {
  const id = obtenerId(item)
  if (!id) return
  const email = obtenerEmailCuidador()
  try {
    await api.delete(`/eventos/${id}`, {
      headers: { 'x-user-email': email }
    })
    eventos.value = eventos.value.filter((ev) => obtenerId(ev) !== id)
    mensajeEstado.value = 'Evento eliminado correctamente.'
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

  const hoyStr = fechaLocalYYYYMMDD(hoy)
  const mananaStr = fechaLocalYYYYMMDD(manana)

  if (fechaCitaStr === hoyStr) {
    return { texto: '¡ES HOY!', clase: 'bg-[#FDECEC] text-[#D64545] border border-[#D64545]/30' }
  }
  if (fechaCitaStr === mananaStr) {
    return { texto: 'MAÑANA (1 día antes)', clase: 'bg-[#FFF4E0] text-[#F2A33A] border border-[#F2A33A]/30' }
  }
  return null
}

const sincronizarSilencioso = () => {
  if (mostrarModal.value || cargandoGuardado.value) return
  cargarEventos(true)
}

onMounted(() => {
  cargarEventos()
  intervaloSync = setInterval(sincronizarSilencioso, 10000)
  window.addEventListener('focus', sincronizarSilencioso)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
  window.removeEventListener('focus', sincronizarSilencioso)
})
</script>