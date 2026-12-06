<template>
  <div class="space-y-6 max-w-6xl mx-auto">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Contactos de Emergencia</h1>
        <p class="text-sm text-[#5C7678] mt-1">Red de apoyo del perfil del paciente y familiares sincronizados con tu app móvil.</p>
      </div>
      <button
        @click="abrirModalCrear"
        class="inline-flex items-center gap-1.5 py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-white text-sm font-medium rounded-xl shadow-sm transition-colors cursor-pointer"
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
      <button @click="mensajeEstado = ''" class="p-1 rounded-lg text-[#5C7678] hover:text-[#1F3B3D] hover:bg-black/5 transition-colors ml-4 cursor-pointer">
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
          <div class="flex justify-between items-start gap-2">
            <div>
              <h3 class="font-bold text-[#1F3B3D] text-base">{{ item.nombre }}</h3>
              <span
                v-if="item.esPrincipalPerfil"
                class="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#2D6E73] text-white"
              >
                Principal • Perfil Paciente
              </span>
            </div>

            <div class="flex items-center space-x-1 shrink-0">
              <span class="text-xs bg-[#E9F2F1] text-[#2D6E73] border border-[#DFE9E7] font-semibold px-2.5 py-0.5 rounded-lg mr-1">
                {{ item.relacion }}
              </span>
              <button
                @click="abrirModalEditar(item)"
                class="p-1.5 text-[#5C7678] hover:text-[#2D6E73] rounded-lg hover:bg-[#E9F2F1] transition-colors cursor-pointer"
                title="Editar"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
              <button
                @click="eliminarContacto(item)"
                class="p-1.5 text-[#5C7678] hover:text-[#D64545] rounded-lg hover:bg-[#FDECEC] transition-colors cursor-pointer"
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
    <div
      v-if="mostrarModal"
      class="fixed inset-0 bg-[#0F1A1B]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      @click.self="!cargandoGuardado && cerrarModal()"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#DFE9E7]">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-3">
          <h3 class="text-lg font-bold text-[#1F3B3D]">
            {{ modoEdicion ? 'Editar Contacto de Emergencia' : 'Agregar Contacto de Emergencia' }}
          </h3>
          <button @click="cerrarModal" class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors cursor-pointer">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarContacto" class="space-y-3.5">
          <!-- Aviso de error / duplicado dentro del modal -->
          <div
            v-if="errorModal"
            role="alert"
            class="p-3 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-xs font-semibold text-[#D64545]"
          >
            {{ errorModal }}
          </div>

          <div>
            <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Nombre Completo</label>
            <input
              v-model="form.nombre"
              @input="errorModal = ''"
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
              @input="errorModal = ''"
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
              class="px-4 py-2 text-sm font-medium text-[#5C7678] hover:text-[#1F3B3D] bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="cargandoGuardado"
              class="px-4 py-2 text-sm bg-[#2D6E73] text-white font-semibold rounded-xl hover:bg-[#1B494D] disabled:opacity-50 transition-colors cursor-pointer"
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
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const auth = useAuthStore()
const uiStore = useUiStore()

const contactos = ref([])
const pacienteActivo = ref(null)
const cargando = ref(true)
const cargandoGuardado = ref(false)
const mostrarModal = ref(false)
const modoEdicion = ref(false)
const contactoEditando = ref(null)

const mensajeEstado = ref('')
const esError = ref(false)
const errorModal = ref('')

const form = ref({ nombre: '', relacion: '', telefono: '' })
let intervaloSync = null

const obtenerEmailUsuarioActivo = () => {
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

const construirHeaders = () => {
  const email = obtenerEmailUsuarioActivo()
  return {
    ...(email ? { 'x-user-email': email } : {}),
    'Cache-Control': 'no-cache'
  }
}

// Normaliza teléfono a últimos 10 dígitos para detectar duplicados aunque tengan +52, espacios o guiones
const limpiarTelefono = (tel) => {
  const digitos = String(tel || '').replace(/\D/g, '')
  return digitos.length > 10 ? digitos.slice(-10) : digitos
}

// Normaliza nombre (minúsculas, sin acentos ni espacios extra)
const normalizarTexto = (txt) =>
  String(txt || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')

const normalizarContacto = (item) => {
  const id = String(item._id || item.id || '')
  return {
    ...item,
    id,
    _id: id,
    nombre: item.nombre || item.name || 'Sin nombre',
    relacion: item.relacion || item.parentesco || item.rol || 'Familiar',
    telefono: item.telefono || item.phone || item.numero || '',
    esPrincipalPerfil: false
  }
}

const extraerContactoDePaciente = (pac) => {
  if (!pac || typeof pac !== 'object') return null

  const anidado = pac.contacto_emergencia && typeof pac.contacto_emergencia === 'object'
    ? pac.contacto_emergencia
    : (pac.contactoEmergencia && typeof pac.contactoEmergencia === 'object' ? pac.contactoEmergencia : null)

  const nombre =
    anidado?.nombre ||
    pac.contacto_emergencia_nombre ||
    pac.contactoEmergenciaNombre ||
    pac.nombre_contacto_emergencia ||
    pac.contacto_nombre ||
    (typeof pac.contacto_emergencia === 'string' && !/^\d+$/.test(pac.contacto_emergencia.trim()) ? pac.contacto_emergencia : '')

  const telefono =
    anidado?.telefono ||
    pac.contacto_emergencia_telefono ||
    pac.contactoEmergenciaTelefono ||
    pac.telefono_contacto_emergencia ||
    pac.telefono_emergencia ||
    pac.contacto_telefono ||
    (typeof pac.contacto_emergencia === 'string' && /^\+?\d[\d\s-]+$/.test(pac.contacto_emergencia.trim()) ? pac.contacto_emergencia : '')

  const relacion =
    anidado?.relacion ||
    anidado?.parentesco ||
    pac.contacto_emergencia_relacion ||
    pac.contacto_emergencia_parentesco ||
    pac.parentesco_emergencia ||
    'Contacto de Perfil'

  if (!nombre && !telefono) return null

  return {
    id: `perfil_${pac._id || pac.id || 'paciente'}`,
    _id: `perfil_${pac._id || pac.id || 'paciente'}`,
    pacienteId: String(pac._id || pac.id || ''),
    nombre: String(nombre || 'Contacto Principal').trim(),
    relacion: String(relacion || 'Contacto de Perfil').trim(),
    telefono: String(telefono || '').trim(),
    esPrincipalPerfil: true
  }
}

// Busca si ya existe otro contacto con el mismo teléfono o el mismo nombre
const buscarDuplicado = (nombreInput, telefonoInput, idIgnorar = null) => {
  const telNuevo = limpiarTelefono(telefonoInput)
  const nomNuevo = normalizarTexto(nombreInput)

  return contactos.value.find((c) => {
    if (idIgnorar && String(c.id) === String(idIgnorar)) return false

    const telExistente = limpiarTelefono(c.telefono)
    const nomExistente = normalizarTexto(c.nombre)

    if (telNuevo && telExistente && telNuevo === telExistente) return true
    if (nomNuevo && nomExistente && nomNuevo === nomExistente) return true
    return false
  })
}

const abrirModalCrear = () => {
  modoEdicion.value = false
  contactoEditando.value = null
  errorModal.value = ''
  form.value = { nombre: '', relacion: '', telefono: '' }
  mostrarModal.value = true
}

const abrirModalEditar = (item) => {
  modoEdicion.value = true
  contactoEditando.value = item
  errorModal.value = ''
  form.value = {
    nombre: item.nombre || '',
    relacion: item.relacion || '',
    telefono: item.telefono || ''
  }
  mostrarModal.value = true
}

const cerrarModal = () => {
  form.value = { nombre: '', relacion: '', telefono: '' }
  contactoEditando.value = null
  errorModal.value = ''
  mostrarModal.value = false
}

const cargarContactos = async (silencioso = false) => {
  if (!silencioso) cargando.value = true
  try {
    const headers = construirHeaders()
    const [resContactos, resPacientes] = await Promise.all([
      api.get('/contactos', { headers }).catch(() => ({ data: [] })),
      api.get('/pacientes', { headers }).catch(() => ({ data: [] }))
    ])

    const rawContactos = Array.isArray(resContactos.data)
      ? resContactos.data
      : (resContactos.data?.data ?? [])
    const listaContactos = Array.isArray(rawContactos) ? rawContactos.map(normalizarContacto) : []

    const rawPacientes = Array.isArray(resPacientes.data)
      ? resPacientes.data
      : (resPacientes.data?.data ?? [])
    const pac = Array.isArray(rawPacientes) && rawPacientes.length > 0 ? rawPacientes[0] : null
    pacienteActivo.value = pac

    const contactoPerfil = extraerContactoDePaciente(pac)
    const combinados = []
    const telefonosVistos = new Set()
    const nombresVistos = new Set()

    const registrarVisto = (c) => {
      const t = limpiarTelefono(c.telefono)
      const n = normalizarTexto(c.nombre)
      if (t) telefonosVistos.add(t)
      if (n) nombresVistos.add(n)
    }

    const yaEstaRegistrado = (c) => {
      const t = limpiarTelefono(c.telefono)
      const n = normalizarTexto(c.nombre)
      if (t && telefonosVistos.has(t)) return true
      if (n && nombresVistos.has(n)) return true
      return false
    }

    if (contactoPerfil) {
      const telPerfil = limpiarTelefono(contactoPerfil.telefono)
      const nomPerfil = normalizarTexto(contactoPerfil.nombre)
      const duplicadoIdx = listaContactos.findIndex((c) => {
        const t = limpiarTelefono(c.telefono)
        const n = normalizarTexto(c.nombre)
        return (telPerfil && t === telPerfil) || (nomPerfil && n === nomPerfil)
      })

      if (duplicadoIdx !== -1) {
        const existente = listaContactos.splice(duplicadoIdx, 1)[0]
        const fusionado = {
          ...existente,
          esPrincipalPerfil: true,
          pacienteId: contactoPerfil.pacienteId
        }
        combinados.push(fusionado)
        registrarVisto(fusionado)
      } else {
        combinados.push(contactoPerfil)
        registrarVisto(contactoPerfil)
      }
    }

    for (const c of listaContactos) {
      if (!yaEstaRegistrado(c)) {
        combinados.push(c)
        registrarVisto(c)
      }
    }

    if (JSON.stringify(contactos.value) !== JSON.stringify(combinados)) {
      contactos.value = combinados
    }
  } catch (err) {
    if (!silencioso) console.error('Error al cargar contactos:', err)
  } finally {
    if (!silencioso) cargando.value = false
  }
}

const actualizarContactoEnPerfil = async (pacId, datos) => {
  if (!pacId) return
  await api.put(
    `/pacientes/${pacId}`,
    {
      contacto_emergencia_nombre: datos.nombre,
      contacto_emergencia_telefono: datos.telefono,
      contacto_emergencia_relacion: datos.relacion,
      contacto_emergencia: {
        nombre: datos.nombre,
        telefono: datos.telefono,
        relacion: datos.relacion
      }
    },
    { headers: construirHeaders() }
  ).catch(() => {})
}

const guardarContacto = async () => {
  if (cargandoGuardado.value) return
  errorModal.value = ''
  mensajeEstado.value = ''
  esError.value = false

  const nombreLimpio = form.value.nombre.trim()
  const relacionLimpia = form.value.relacion.trim()
  const telefonoLimpio = form.value.telefono.trim()

  if (limpiarTelefono(telefonoLimpio).length < 7) {
    errorModal.value = 'Ingresa un número de teléfono válido.'
    return
  }

  // Validación estricta contra duplicados
  const idActual = modoEdicion.value && contactoEditando.value ? contactoEditando.value.id : null
  const duplicado = buscarDuplicado(nombreLimpio, telefonoLimpio, idActual)
  if (duplicado) {
    const mismoTel = limpiarTelefono(duplicado.telefono) === limpiarTelefono(telefonoLimpio)
    errorModal.value = mismoTel
      ? `El teléfono ${telefonoLimpio} ya está registrado con "${duplicado.nombre}".`
      : `Ya existe un contacto registrado con el nombre "${duplicado.nombre}".`
    return
  }

  cargandoGuardado.value = true
  const email = obtenerEmailUsuarioActivo()
  const payload = {
    nombre: nombreLimpio,
    relacion: relacionLimpia,
    telefono: telefonoLimpio,
    parentesco: relacionLimpia,
    ...(email ? { user_email: email } : {})
  }

  try {
    if (modoEdicion.value && contactoEditando.value) {
      const target = contactoEditando.value
      const esSoloDePerfil = String(target.id).startsWith('perfil_')

      if (target.esPrincipalPerfil) {
        await actualizarContactoEnPerfil(target.pacienteId, payload)
      }

      if (!esSoloDePerfil) {
        await api.put(`/contactos/${target.id}`, payload, { headers: construirHeaders() })
      }

      mensajeEstado.value = 'Contacto actualizado con éxito'
      uiStore.addToast?.({ tipo: 'success', titulo: 'Contacto actualizado', mensaje: 'Los cambios se guardaron correctamente.' })
    } else {
      await api.post('/contactos', payload, { headers: construirHeaders() })
      mensajeEstado.value = 'Contacto guardado con éxito'
      uiStore.addToast?.({ tipo: 'success', titulo: 'Contacto guardado', mensaje: 'El contacto ya está sincronizado.' })
    }
    cerrarModal()
    await cargarContactos()
  } catch (err) {
    errorModal.value = err.response?.data?.mensaje || 'Error al procesar el contacto.'
  } finally {
    cargandoGuardado.value = false
  }
}

const eliminarContacto = async (item) => {
  if (!confirm('¿Seguro que deseas eliminar este contacto?')) return
  try {
    const esSoloDePerfil = String(item.id).startsWith('perfil_')

    if (item.esPrincipalPerfil && item.pacienteId) {
      await actualizarContactoEnPerfil(item.pacienteId, { nombre: '', telefono: '', relacion: '' })
    }

    if (!esSoloDePerfil) {
      await api.delete(`/contactos/${item.id}`, { headers: construirHeaders() })
    }

    mensajeEstado.value = 'Contacto eliminado con éxito'
    uiStore.addToast?.({ tipo: 'success', titulo: 'Contacto eliminado', mensaje: 'Se eliminó de la red de apoyo.' })
    await cargarContactos()
  } catch (err) {
    esError.value = true
    mensajeEstado.value = 'Error al eliminar el contacto'
  }
}

const sincronizarSilencioso = () => {
  if (mostrarModal.value || cargandoGuardado.value) return
  cargarContactos(true)
}

onMounted(() => {
  cargarContactos()
  intervaloSync = setInterval(sincronizarSilencioso, 5000)
  window.addEventListener('focus', sincronizarSilencioso)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
  window.removeEventListener('focus', sincronizarSilencioso)
})
</script>