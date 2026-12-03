<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Historial Médico Cifrado</h1>
        <p class="text-sm text-[#5C7678] mt-1">
          Información encriptada en servidor con el Algoritmo de Cifrado César (+5).
        </p>
      </div>
      <button
        @click="abrirModal"
        class="py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-white text-sm font-medium rounded-xl shadow-sm transition-colors"
      >
        + Nuevo Diagnóstico Cifrado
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
      <button @click="mensajeEstado = ''" class="font-bold ml-4 text-[#5C7678] hover:text-[#1F3B3D]">&times;</button>
    </div>

    <!-- Lista de Registros -->
    <div class="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#DFE9E7] p-6">
      <div v-if="cargando" class="text-center py-8 text-[#5C7678] text-sm">
        Cargando historial desde MongoDB y descifrando en servidor...
      </div>

      <div v-else-if="historial.length === 0" class="text-center py-8 text-[#5C7678] text-sm">
        No hay diagnósticos registrados en el historial médico.
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="(item, index) in historial"
          :key="index"
          class="p-4 border border-[#DFE9E7] rounded-xl bg-[#F4F8F7] space-y-2"
        >
          <div class="flex justify-between items-center">
            <h3 class="font-bold text-[#1F3B3D] text-base">{{ item.titulo }}</h3>
            <span class="text-xs text-[#5C7678]">{{ formatearFecha(item.fecha) }}</span>
          </div>
          <p class="text-sm text-[#1F3B3D]"><strong>Diagnóstico:</strong> {{ item.diagnostico }}</p>
          <p v-if="item.notas" class="text-xs text-[#5C7678]"><strong>Notas adicionales:</strong> {{ item.notas }}</p>
          <div class="pt-1">
            <span class="inline-flex items-center gap-1.5 text-[11px] bg-[#E6F5EC] text-[#3FA672] border border-[#3FA672]/30 font-semibold px-2.5 py-0.5 rounded-lg">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
              Cifrado César Activo
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Agregar Diagnóstico -->
    <div v-if="mostrarModal" class="fixed inset-0 bg-[#0F1A1B]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#DFE9E7]">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-3">
          <h3 class="text-lg font-bold text-[#1F3B3D]">Agregar Diagnóstico al Historial</h3>
          <button @click="cerrarModal" class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarNota" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Título / Motivo</label>
            <input
              v-model="form.titulo"
              type="text"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="Ej: Consulta General"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Diagnóstico (Se cifrará en BD)</label>
            <textarea
              v-model="form.diagnostico"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              rows="3"
              placeholder="Ej: Paciente presenta hipertensión leve..."
            ></textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Notas Médicas Adicionales</label>
            <textarea
              v-model="form.notas"
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              rows="2"
              placeholder="Indicaciones del médico..."
            ></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-3 border-t border-[#DFE9E7]">
            <button
              type="button"
              @click="cerrarModal"
              class="px-4 py-2 text-sm font-medium text-[#5C7678] hover:text-[#1F3B3D] bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="cargandoGuardado"
              class="px-4 py-2 text-sm bg-[#2D6E73] text-white font-semibold rounded-xl hover:bg-[#1B494D] disabled:opacity-50 transition-colors"
            >
              {{ cargandoGuardado ? 'Cifrando...' : 'Cifrar y Guardar' }}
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

const historial = ref([])
const cargando = ref(true)
const cargandoGuardado = ref(false)
const mostrarModal = ref(false)
const mensajeEstado = ref('')
const esError = ref(false)

const form = ref({
  titulo: '',
  diagnostico: '',
  notas: ''
})

const abrirModal = () => {
  form.value = { titulo: '', diagnostico: '', notas: '' }
  mostrarModal.value = true
}

const cerrarModal = () => {
  form.value = { titulo: '', diagnostico: '', notas: '' }
  mostrarModal.value = false
}

const cargarHistorial = async () => {
  cargando.value = true
  try {
    const res = await api.get('/historial-medico')
    historial.value = res.data.historial || []
  } catch (err) {
    console.error('Error al cargar historial:', err)
  } finally {
    cargando.value = false
  }
}

const guardarNota = async () => {
  cargandoGuardado.value = true
  mensajeEstado.value = ''
  esError.value = false
  try {
    const res = await api.post('/historial-medico', form.value)
    mensajeEstado.value = res.data.mensaje || 'Registro cifrado guardado exitosamente.'
    cerrarModal()
    await cargarHistorial()
  } catch (err) {
    esError.value = true
    mensajeEstado.value = err.response?.data?.mensaje || 'Error al guardar la nota cifrada.'
    console.error('Error al guardar nota cifrada:', err)
  } finally {
    cargandoGuardado.value = false
  }
}

const formatearFecha = (f) => f ? new Date(f).toLocaleString() : ''

onMounted(() => {
  cargarHistorial()
})
</script>