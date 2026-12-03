<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Contactos de Emergencia</h1>
        <p class="text-sm text-[#5C7678] mt-1">Red de apoyo y familiares guardados en MongoDB Atlas.</p>
      </div>
      <button
        @click="abrirModalCrear"
        class="inline-flex items-center gap-1.5 py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-white text-sm font-medium rounded-xl shadow-sm transition-colors"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Nuevo Contacto</span>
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
      <button @click="mensajeEstado = ''" class="p-1 rounded-lg text-[#5C7678] hover:text-[#1F3B3D] hover:bg-black/5 transition-colors ml-4">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#DFE9E7] p-6">
      <div v-if="cargando" class="text-center py-8 text-[#5C7678] text-sm">Cargando contactos...</div>
      <div v-else-if="contactos.length === 0" class="text-center py-8 text-[#5C7678] text-sm">No hay contactos de emergencia registrados.</div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="(item, idx) in contactos"
          :key="item.id || item._id || idx"
          class="p-4 border border-[#DFE9E7] rounded-xl bg-[#F4F8F7] hover:bg-[#E9F2F1]/50 transition-colors space-y-2 relative group"
        >
          <div class="flex justify-between items-center">
            <h3 class="font-bold text-[#1F3B3D] text-base">{{ item.nombre }}</h3>
            <div class="flex items-center space-x-1">
              <span class="text-xs bg-[#E9F2F1] text-[#2D6E73] border border-[#DFE9E7] font-semibold px-2.5 py-0.5 rounded-lg mr-1">
                {{ item.relacion }}
              </span>
              <button
                @click="abrirModalEditar(item)"
                class="p-1.5 text-[#5C7678] hover:text-[#2D6E73] rounded-lg hover:bg-[#E9F2F1] transition-colors"
                title="Editar"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
              <button
                @click="eliminarContacto(item.id || item._id)"
                class="p-1.5 text-[#5C7678] hover:text-[#D64545] rounded-lg hover:bg-[#FDECEC] transition-colors"
                title="Eliminar"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          </div>
          <p class="text-sm text-[#5C7678] flex items-center gap-1.5">
            <svg class="w-4 h-4 text-[#2D6E73] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
            </svg>
            <span class="font-medium text-[#1F3B3D]">{{ item.telefono }}</span>
          </p>
        </div>
      </div>
    </div>

    <!-- Modal Crear / Editar -->
    <div v-if="mostrarModal" class="fixed inset-0 bg-[#0F1A1B]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#DFE9E7]">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-3">
          <h3 class="text-lg font-bold text-[#1F3B3D]">
            {{ modoEdicion ? 'Editar Contacto de Emergencia' : 'Agregar Contacto de Emergencia' }}
          </h3>
          <button @click="cerrarModal" class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarContacto" class="space-y-3.5">
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Nombre Completo</label>
            <input
              v-model="form.nombre"
              type="text"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="Ej: Maria González"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Parentezco / Relación</label>
            <input
              v-model="form.relacion"
              type="text"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="Ej: Hermano, Hija, Médico"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Teléfono</label>
            <input
              v-model="form.telefono"
              type="text"
              required
              class="w-full px-3.5 py-2 border border-[#DFE9E7] rounded-xl text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              placeholder="3312345678"
            />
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
              {{ cargandoGuardado ? 'Guardando...' : (modoEdicion ? 'Actualizar' : 'Guardar Contacto') }}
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

const contactos = ref([])
const cargando = ref(true)
const cargandoGuardado = ref(false)
const mostrarModal = ref(false)
const modoEdicion = ref(false)
const contactoTargetId = ref(null)

const mensajeEstado = ref('')
const esError = ref(false)

const form = ref({ nombre: '', relacion: '', telefono: '' })

const abrirModalCrear = () => {
  modoEdicion.value = false
  contactoTargetId.value = null
  form.value = { nombre: '', relacion: '', telefono: '' }
  mostrarModal.value = true
}

const abrirModalEditar = (item) => {
  modoEdicion.value = true
  contactoTargetId.value = item.id || item._id
  form.value = {
    nombre: item.nombre || '',
    relacion: item.relacion || '',
    telefono: item.telefono || ''
  }
  mostrarModal.value = true
}

const cerrarModal = () => {
  form.value = { nombre: '', relacion: '', telefono: '' }
  mostrarModal.value = false
}

const cargarContactos = async () => {
  cargando.value = true
  try {
    const res = await api.get('/contactos')
    contactos.value = res.data || []
  } catch (err) {
    console.error('Error al cargar contactos:', err)
  } finally {
    cargando.value = false
  }
}

const guardarContacto = async () => {
  cargandoGuardado.value = true
  mensajeEstado.value = ''
  esError.value = false
  try {
    if (modoEdicion.value) {
      await api.put(`/contactos/${contactoTargetId.value}`, form.value)
      mensajeEstado.value = 'Contacto actualizado con éxito'
      uiStore.mostrarToast('Contacto actualizado', 'exito')
    } else {
      await api.post('/contactos', form.value)
      mensajeEstado.value = 'Contacto guardado con éxito'
      uiStore.mostrarToast('Contacto guardado', 'exito')
    }
    cerrarModal()
    await cargarContactos()
  } catch (err) {
    esError.value = true
    mensajeEstado.value = 'Error al procesar el contacto'
  } finally {
    cargandoGuardado.value = false
  }
}

const eliminarContacto = async (id) => {
  if (!confirm('¿Seguro que deseas eliminar este contacto?')) return
  try {
    await api.delete(`/contactos/${id}`)
    mensajeEstado.value = 'Contacto eliminado con éxito'
    uiStore.mostrarToast('Contacto eliminado', 'exito')
    await cargarContactos()
  } catch (err) {
    esError.value = true
    mensajeEstado.value = 'Error al eliminar el contacto'
  }
}

onMounted(() => { cargarContactos() })
</script>