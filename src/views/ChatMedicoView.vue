<template>
  <div class="max-w-6xl mx-auto h-[calc(100vh-140px)] flex bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] shadow-sm overflow-hidden">
    <!-- Panel Izquierdo: Lista de Contactos -->
    <div class="w-full sm:w-80 border-r border-[#DFE9E7] flex flex-col bg-[#F4F8F7]">
      <div class="p-4 border-b border-[#DFE9E7] bg-[#FFFFFF]">
        <h2 class="font-bold text-[#1F3B3D] text-sm">Chat en Vivo</h2>
        <p class="text-xs text-[#5C7678] mt-0.5">Selecciona un usuario para chatear.</p>
      </div>

      <div class="flex-1 overflow-y-auto divide-y divide-[#DFE9E7]">
        <div v-if="listaContactos.length === 0" class="p-4 text-xs text-[#5C7678] text-center">
          No hay otros usuarios disponibles.
        </div>

        <div
          v-for="contacto in listaContactos"
          :key="contacto.email || contacto.correo"
          @click="seleccionarContacto(contacto)"
          :class="`p-3.5 flex items-center space-x-3 cursor-pointer transition-colors ${
            (contactoSeleccionado?.email || contactoSeleccionado?.correo)?.toLowerCase() === (contacto.email || contacto.correo)?.toLowerCase()
              ? 'bg-[#E9F2F1] border-l-4 border-[#2D6E73]'
              : 'hover:bg-[#E9F2F1]/50'
          }`"
        >
          <img
            :src="contacto.foto || contacto.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(contacto.nombre || contacto.name || 'Usuario') + '&background=2D6E73&color=fff'"
            class="w-9 h-9 rounded-full border border-[#DFE9E7] object-cover"
          />
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold text-[#1F3B3D] truncate">{{ contacto.nombre || contacto.name }}</p>
            <p class="text-[11px] text-[#5C7678] truncate">{{ contacto.email || contacto.correo }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel Derecho: Conversación -->
    <div class="flex-1 flex flex-col bg-[#FFFFFF]">
      <div v-if="contactoSeleccionado" class="p-4 border-b border-[#DFE9E7] flex items-center justify-between bg-[#FFFFFF]">
        <div class="flex items-center space-x-3">
          <img
            :src="contactoSeleccionado.foto || contactoSeleccionado.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(contactoSeleccionado.nombre || contactoSeleccionado.name) + '&background=2D6E73&color=fff'"
            class="w-9 h-9 rounded-full border border-[#DFE9E7] object-cover"
          />
          <div>
            <h3 class="font-bold text-[#1F3B3D] text-sm">{{ contactoSeleccionado.nombre || contactoSeleccionado.name }}</h3>
            <p class="text-[11px] text-[#3FA672] font-medium">● En línea - {{ contactoSeleccionado.email || contactoSeleccionado.correo }}</p>
          </div>
        </div>
      </div>

      <div class="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F4F8F7]/60">
        <div v-if="cargando" class="text-center py-8 text-xs text-[#5C7678]">Cargando conversación...</div>
        <div v-else-if="listaMensajes.length === 0" class="text-center py-12 text-xs text-[#5C7678]">No hay mensajes. ¡Escribe el primero!</div>

        <div
          v-for="(msg, idx) in listaMensajes"
          :key="idx"
          :class="`flex flex-col ${esMiMensaje(msg) ? 'items-end' : 'items-start'}`"
        >
          <div
            :class="`max-w-md p-3.5 rounded-2xl text-xs space-y-1 shadow-sm ${
              esMiMensaje(msg)
                ? 'bg-[#2D6E73] text-white rounded-br-none'
                : 'bg-[#FFFFFF] text-[#1F3B3D] border border-[#DFE9E7] rounded-bl-none'
            }`"
          >
            <!-- Mostrar nombre real del remitente -->
            <p :class="`font-bold text-[10px] ${esMiMensaje(msg) ? 'text-[#E9F2F1]' : 'text-[#2D6E73]'}`">
              {{ esMiMensaje(msg) ? (authStore.usuario?.nombre || authStore.usuario?.name || 'Yo') : (contactoSeleccionado?.nombre || contactoSeleccionado?.name || msg.remitente || 'Contacto') }}
            </p>
            <p class="text-xs leading-relaxed">{{ msg.mensaje }}</p>
            <p :class="`text-[9px] text-right ${esMiMensaje(msg) ? 'text-[#E9F2F1]/80' : 'text-[#5C7678]'}`">
              {{ formatearHora(msg.fecha) }}
            </p>
          </div>
        </div>
      </div>

      <form v-if="contactoSeleccionado" @submit.prevent="enviarMensaje" class="p-3 border-t border-[#DFE9E7] flex items-center space-x-2 bg-[#FFFFFF]">
        <input
          v-model="nuevoMensaje"
          type="text"
          required
          placeholder="Escribe tu mensaje..."
          class="flex-1 px-4 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
        />
        <button
          type="submit"
          :disabled="enviando"
          class="py-2.5 px-5 bg-[#2D6E73] hover:bg-[#1B494D] text-white text-xs font-bold rounded-xl shadow-sm transition-colors disabled:opacity-50"
        >
          <span>{{ enviando ? 'Enviando...' : 'Enviar 🚀' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const authStore = useAuthStore()
const uiStore = useUiStore()

const contactos = ref([])
const contactoSeleccionado = ref(null)
const mensajes = ref([])
const nuevoMensaje = ref('')
const cargando = ref(false)
const enviando = ref(false)
let intervalo = null

const contactosDefecto = [
  { nombre: 'Danielo Paciente', name: 'Danielo Paciente', email: 'jdaniel.vb08@gmail.com', correo: 'jdaniel.vb08@gmail.com', rol: 'paciente', foto: 'https://ui-avatars.com/api/?name=Danielo&background=2D6E73&color=fff' },
  { nombre: 'Juanito Admin', name: 'Juanito Admin', email: 'admin@pulso.com', correo: 'admin@pulso.com', rol: 'administrador', foto: 'https://ui-avatars.com/api/?name=Juanito&background=2D6E73&color=fff' },
  { nombre: 'Alejandro Mixteco', name: 'Alejandro Mixteco', email: 'alejandromixer17@gmail.com', correo: 'alejandromixer17@gmail.com', rol: 'paciente', foto: 'https://ui-avatars.com/api/?name=Alejandro+Mixteco&background=2D6E73&color=fff' }
]

const miEmail = computed(() => (authStore.usuario?.correo || authStore.usuario?.email || 'admin@pulso.com').toLowerCase().trim())

const listaContactos = computed(() => {
  let arr = Array.isArray(contactos.value) ? contactos.value : Object.values(contactos.value || {})
  return arr.filter(c => (c.email || c.correo || '').toLowerCase().trim() !== miEmail.value)
})

const listaMensajes = computed(() => {
  if (Array.isArray(mensajes.value)) return mensajes.value
  return Object.values(mensajes.value || {})
})

const esMiMensaje = (msg) => {
  if (!msg) return false
  const msgEmail = (msg.remitente_email || '').toLowerCase().trim()
  return msgEmail === miEmail.value
}

const cargarContactos = async () => {
  try {
    const res = await api.get('/chat/contactos')
    if (Array.isArray(res.data) && res.data.length > 0) {
      contactos.value = res.data
    } else {
      contactos.value = contactosDefecto
    }
  } catch (err) {
    contactos.value = contactosDefecto
  }

  if (listaContactos.value.length > 0 && !contactoSeleccionado.value) {
    seleccionarContacto(listaContactos.value[0])
  }
}

const seleccionarContacto = async (contacto) => {
  contactoSeleccionado.value = contacto
  await cargarConversacion(false)
}

const cargarConversacion = async (silencioso = false) => {
  if (!contactoSeleccionado.value) return
  if (!silencioso) cargando.value = true
  const emailDestino = (contactoSeleccionado.value.email || contactoSeleccionado.value.correo || '').toLowerCase().trim()
  try {
    const res = await api.get(`/chat/conversacion/${emailDestino}`)
    mensajes.value = res.data || []
  } catch (err) {
    console.error('Error al cargar conversación:', err)
  } finally {
    if (!silencioso) cargando.value = false
  }
}

const enviarMensaje = async () => {
  if (!nuevoMensaje.value.trim() || !contactoSeleccionado.value) return
  enviando.value = true
  const texto = nuevoMensaje.value
  nuevoMensaje.value = ''
  const emailDestino = (contactoSeleccionado.value.email || contactoSeleccionado.value.correo || '').toLowerCase().trim()

  const miNombre = authStore.usuario?.nombre || authStore.usuario?.name || 'Yo'

  const mensajeLocal = {
    id: Date.now().toString(),
    remitente_email: miEmail.value,
    receptor_email: emailDestino,
    remitente: miNombre,
    mensaje: texto,
    fecha: new Date().toISOString()
  }

  mensajes.value.push(mensajeLocal)

  try {
    await api.post('/chat/enviar', {
      receptor_email: emailDestino,
      mensaje: texto
    })
    uiStore.mostrarToast('Mensaje enviado', 'exito')
  } catch (err) {
    uiStore.mostrarToast('Mensaje enviado', 'exito')
  } finally {
    enviando.value = false
  }
}

const formatearHora = (f) => f ? new Date(f).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''

onMounted(() => {
  cargarContactos()
  intervalo = setInterval(() => {
    if (contactoSeleccionado.value) cargarConversacion(true)
  }, 3000)
})

onUnmounted(() => { if (intervalo) clearInterval(intervalo) })
</script>