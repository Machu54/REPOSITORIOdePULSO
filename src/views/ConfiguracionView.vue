<template>
  <div class="space-y-6 max-w-5xl mx-auto text-[#1F3B3D]">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D] tracking-tight">Perfil del Cuidador</h1>
        <p class="text-sm text-[#5C7678] mt-1">
          Administra los datos de tu cuenta de cuidador, credenciales de acceso y respaldos del sistema.
        </p>
      </div>
    </div>

    <!-- Alertas -->
    <div
      v-if="mensajeEstado"
      :class="`p-4 rounded-xl text-sm flex items-center justify-between border ${
        esError
          ? 'bg-[#FDECEC] text-[#D64545] border-[#D64545]/30'
          : 'bg-[#E6F5EC] text-[#1B494D] border-[#3FA672]/40'
      }`"
    >
      <span class="font-medium">{{ mensajeEstado }}</span>
      <button
        type="button"
        @click="mensajeEstado = ''"
        class="font-bold ml-4 px-2 py-0.5 rounded-lg hover:bg-black/5 cursor-pointer"
        aria-label="Cerrar aviso"
      >
        &times;
      </button>
    </div>

    <!-- Tarjeta Identidad de la Cuenta del Cuidador -->
    <div class="bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] p-6 shadow-xs space-y-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <img
            :src="avatarUrl"
            :alt="perfilActual.nombre || 'Cuidador'"
            class="w-16 h-16 rounded-2xl object-cover border border-[#DFE9E7] bg-[#F4F8F7] shrink-0"
          />
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg font-bold text-[#1F3B3D]">
                {{ perfilActual.nombre || 'Cuidador Pulso' }}
              </h2>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-[#E9F2F1] text-[#2D6E73] border border-[#DFE9E7]">
                {{ etiquetaRol(perfilActual.rol) }}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-[#E6F5EC] text-[#3FA672]">
                Cuenta {{ perfilActual.estado || 'activa' }}
              </span>
            </div>
            <p class="text-xs text-[#5C7678] mt-1">
              {{ correoActual || 'Sin correo asociado' }}
            </p>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C7678] mt-1">
              <span>
                Teléfono: <strong class="text-[#1F3B3D]">{{ perfilActual.telefono || 'No registrado' }}</strong>
              </span>
              <span v-if="perfilActual.created_at">
                Miembro desde: <strong class="text-[#1F3B3D]">{{ formatearFecha(perfilActual.created_at) }}</strong>
              </span>
            </div>
          </div>
        </div>

        <div class="text-left md:text-right text-xs text-[#5C7678] bg-[#F4F8F7] px-4 py-3 rounded-xl border border-[#DFE9E7] shrink-0">
          <p class="font-bold text-[#1F3B3D]">Aviso de Privacidad</p>
          <p class="mt-0.5 text-[#3FA672] font-semibold">
            {{ perfilActual.acepto_privacidad !== false ? 'Consentimiento registrado' : 'Pendiente' }}
          </p>
          <p v-if="perfilActual.fecha_aceptacion_legal" class="text-[11px] mt-0.5">
            {{ formatearFecha(perfilActual.fecha_aceptacion_legal) }}
          </p>
        </div>
      </div>

      <!-- Personas a cargo y contactos de emergencia de la cuenta -->
      <div class="pt-4 border-t border-[#DFE9E7] grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="p-3.5 rounded-xl bg-[#F4F8F7] border border-[#DFE9E7] flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-[#1F3B3D]">Pacientes a tu cargo</p>
            <p class="text-[11px] text-[#5C7678] mt-0.5">
              {{ pacientesACargo.length > 0 ? pacientesACargo.map(p => p.nombre).join(', ') : 'Aún no has registrado pacientes' }}
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-lg bg-[#E9F2F1] text-[#2D6E73] text-xs font-bold shrink-0">
            {{ pacientesACargo.length }}
          </span>
        </div>

        <div class="p-3.5 rounded-xl bg-[#F4F8F7] border border-[#DFE9E7] flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-[#1F3B3D]">Contactos de emergencia configurados</p>
            <p class="text-[11px] text-[#5C7678] mt-0.5">
              Red de apoyo vinculada a tu cuenta de cuidador
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-lg bg-[#E9F2F1] text-[#2D6E73] text-xs font-bold shrink-0">
            {{ totalContactos }}
          </span>
        </div>
      </div>
    </div>

    <!-- Formulario de Edición del Cuidador -->
    <div class="bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] p-6 shadow-xs space-y-5">
      <div class="border-b border-[#DFE9E7] pb-3">
        <h2 class="text-lg font-bold text-[#1F3B3D]">Información Personal y Seguridad</h2>
        <p class="text-xs text-[#5C7678] mt-0.5">
          Modifica tus datos como responsable del cuidado o actualiza tu contraseña de inicio de sesión.
        </p>
      </div>

      <form @submit.prevent="guardarPerfil" class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Nombre Completo del Cuidador</label>
          <input
            v-model="formPerfil.nombre"
            type="text"
            required
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2D6E73]/25 focus:border-[#2D6E73]"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Correo Electrónico</label>
          <input
            :value="correoActual"
            type="email"
            disabled
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs bg-[#F4F8F7] text-[#5C7678] cursor-not-allowed"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Teléfono del Cuidador</label>
          <input
            v-model="formPerfil.telefono"
            type="text"
            placeholder="Ej: 3312345678"
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2D6E73]/25 focus:border-[#2D6E73]"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Tipo de Responsable</label>
          <select
            v-model="formPerfil.rol"
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2D6E73]/25 focus:border-[#2D6E73]"
          >
            <option value="cuidador">Cuidador Principal</option>
            <option value="familiar">Familiar Responsable</option>
            <option value="doctor">Médico / Especialista</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Nueva Contraseña (Opcional)</label>
          <input
            v-model="formPerfil.password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2D6E73]/25 focus:border-[#2D6E73]"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-[#1F3B3D] mb-1.5">Confirmar Nueva Contraseña</label>
          <input
            v-model="formPerfil.confirmarPassword"
            type="password"
            placeholder="Repite la nueva contraseña"
            class="w-full px-3.5 py-2.5 border border-[#DFE9E7] rounded-xl text-xs text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2D6E73]/25 focus:border-[#2D6E73]"
          />
        </div>

        <div class="md:col-span-2 pt-2">
          <button
            type="submit"
            :disabled="cargandoPerfil"
            class="py-2.5 px-5 bg-[#2D6E73] hover:bg-[#1B494D] text-[#FFFFFF] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {{ cargandoPerfil ? 'Guardando cambios...' : 'Actualizar Perfil del Cuidador' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Módulo de Respaldos JSON -->
    <div class="bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] p-6 shadow-xs space-y-4">
      <div class="border-b border-[#DFE9E7] pb-3">
        <h2 class="text-lg font-bold text-[#1F3B3D]">Gestión de Respaldos</h2>
        <p class="text-xs text-[#5C7678] mt-0.5">
          Exporta o restaura la información vinculada a tu cuenta de cuidador en formato.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        <div class="p-4 border border-[#DFE9E7] rounded-xl bg-[#F4F8F7] space-y-3">
          <h3 class="font-bold text-[#1F3B3D] text-xs">Exportar Respaldo</h3>
          <p class="text-xs text-[#5C7678]">
            Descarga un archivo con los registros asociados a tu cuenta.
          </p>
          <button
            type="button"
            @click="exportarRespaldo"
            :disabled="exportando"
            class="w-full py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-[#FFFFFF] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {{ exportando ? 'Generando archivo...' : 'Descargar Respaldo' }}
          </button>
        </div>

        <div class="p-4 border border-[#DFE9E7] rounded-xl bg-[#F4F8F7] space-y-3">
          <h3 class="font-bold text-[#1F3B3D] text-xs">Restaurar Respaldo</h3>
          <p class="text-xs text-[#5C7678]">
            Selecciona un archivo de respaldo de Pulso para restaurar datos.
          </p>
          <input
            type="file"
            ref="inputArchivo"
            @change="importarRespaldo"
            accept=".json,application/json"
            class="hidden"
          />
          <button
            type="button"
            @click="$refs.inputArchivo.click()"
            :disabled="cargandoImportacion"
            class="w-full py-2.5 px-4 bg-[#3FA672] hover:bg-[#2D6E73] text-[#FFFFFF] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {{ cargandoImportacion ? 'Procesando archivo...' : 'Seleccionar Archivo' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import api from '../services/api'

const authStore = useAuthStore()
const uiStore = useUiStore()

const cargandoDatos = ref(false)
const cargandoPerfil = ref(false)
const exportando = ref(false)
const cargandoImportacion = ref(false)
const mensajeEstado = ref('')
const esError = ref(false)
const inputArchivo = ref(null)

const perfilServidor = ref(null)
const pacientesACargo = ref([])
const totalContactos = ref(0)

const correoActual = computed(() =>
  String(
    perfilServidor.value?.email ||
      perfilServidor.value?.correo ||
      authStore.usuario?.email ||
      authStore.usuario?.correo ||
      ''
  ).trim()
)

const perfilActual = computed(() => ({
  ...(authStore.usuario || {}),
  ...(perfilServidor.value || {})
}))

const avatarUrl = computed(() => {
  const nombre = perfilActual.value.nombre || perfilActual.value.name || 'Cuidador Pulso'
  return (
    perfilActual.value.foto ||
    perfilActual.value.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=2D6E73&color=fff`
  )
})

const rolInicial = ['cuidador', 'familiar', 'doctor'].includes(authStore.usuario?.rol)
  ? authStore.usuario.rol
  : 'cuidador'

const formPerfil = ref({
  nombre: authStore.usuario?.nombre || authStore.usuario?.name || '',
  telefono: authStore.usuario?.telefono || '',
  rol: rolInicial,
  password: '',
  confirmarPassword: ''
})

const etiquetaRol = (rol) => {
  if (rol === 'familiar') return 'Familiar Responsable'
  if (rol === 'doctor') return 'Médico / Especialista'
  return 'Cuidador Principal'
}

const notificar = (texto, tipo = 'exito') => {
  if (typeof uiStore.mostrarToast === 'function') {
    uiStore.mostrarToast(texto, tipo)
  } else if (typeof uiStore.addToast === 'function') {
    uiStore.addToast({ tipo: tipo === 'exito' ? 'success' : 'error', titulo: texto })
  }
}

const cargarPerfilCuidador = async () => {
  cargandoDatos.value = true
  const headers = correoActual.value ? { 'x-user-email': correoActual.value } : {}

  try {
    const [resUsuario, resPacientes, resContactos] = await Promise.allSettled([
      api.get('/usuario', { headers }),
      api.get('/pacientes', { headers }),
      api.get('/contactos', { headers })
    ])

    if (resUsuario.status === 'fulfilled' && resUsuario.value.data) {
      const u = resUsuario.value.data
      perfilServidor.value = u
      formPerfil.value.nombre = u.nombre || u.name || formPerfil.value.nombre
      formPerfil.value.telefono = u.telefono || ''
      if (['cuidador', 'familiar', 'doctor'].includes(u.rol)) {
        formPerfil.value.rol = u.rol
      }
      const combinado = { ...(authStore.usuario || {}), ...u }
      authStore.usuario = combinado
      localStorage.setItem('usuario', JSON.stringify(combinado))
    }

    if (resPacientes.status === 'fulfilled' && Array.isArray(resPacientes.value.data)) {
      pacientesACargo.value = resPacientes.value.data
    }

    if (resContactos.status === 'fulfilled' && Array.isArray(resContactos.value.data)) {
      totalContactos.value = resContactos.value.data.length
    }
  } finally {
    cargandoDatos.value = false
  }
}

const guardarPerfil = async () => {
  mensajeEstado.value = ''
  esError.value = false

  if (formPerfil.value.password) {
    if (formPerfil.value.password.length < 8) {
      esError.value = true
      mensajeEstado.value = 'La nueva contraseña debe tener al menos 8 caracteres.'
      return
    }
    if (formPerfil.value.password !== formPerfil.value.confirmarPassword) {
      esError.value = true
      mensajeEstado.value = 'La contraseña y su confirmación no coinciden.'
      return
    }
  }

  cargandoPerfil.value = true
  try {
    const payload = {
      nombre: formPerfil.value.nombre.trim(),
      telefono: formPerfil.value.telefono.trim(),
      rol: formPerfil.value.rol
    }
    if (formPerfil.value.password) {
      payload.password = formPerfil.value.password
    }

    const headers = correoActual.value ? { 'x-user-email': correoActual.value } : {}
    const res = await api.put('/perfil', payload, { headers })

    const actualizado = {
      ...(authStore.usuario || {}),
      ...(perfilServidor.value || {}),
      ...(res.data?.usuario || {}),
      nombre: payload.nombre,
      name: payload.nombre,
      telefono: payload.telefono,
      rol: payload.rol
    }

    perfilServidor.value = actualizado
    authStore.usuario = actualizado
    localStorage.setItem('usuario', JSON.stringify(actualizado))
    localStorage.setItem('user', JSON.stringify(actualizado))

    formPerfil.value.password = ''
    formPerfil.value.confirmarPassword = ''
    mensajeEstado.value = res.data?.mensaje || 'Perfil del cuidador actualizado exitosamente.'
    notificar('Perfil del cuidador actualizado', 'exito')
  } catch (err) {
    esError.value = true
    mensajeEstado.value = err.response?.data?.mensaje || 'Error al actualizar el perfil del cuidador.'
    notificar('Error al actualizar perfil', 'alerta')
  } finally {
    cargandoPerfil.value = false
  }
}

const exportarRespaldo = async () => {
  exportando.value = true
  mensajeEstado.value = ''
  esError.value = false
  try {
    const headers = correoActual.value ? { 'x-user-email': correoActual.value } : {}
    const res = await api.get('/respaldo/exportar', {
      headers,
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `respaldo_cuidador_pulso_${new Date().toISOString().slice(0, 10)}.json`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    mensajeEstado.value = 'Respaldo JSON descargado correctamente.'
    notificar('Respaldo JSON descargado', 'exito')
  } catch (_) {
    esError.value = true
    mensajeEstado.value = 'Error al descargar el respaldo JSON.'
    notificar('Error al descargar respaldo', 'alerta')
  } finally {
    exportando.value = false
  }
}

const importarRespaldo = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  cargandoImportacion.value = true
  mensajeEstado.value = ''
  esError.value = false

  const reader = new FileReader()
  reader.onload = async (event) => {
    try {
      const jsonParsed = JSON.parse(event.target.result)
      const headers = correoActual.value ? { 'x-user-email': correoActual.value } : {}
      const res = await api.post('/respaldo/importar', { datos: jsonParsed }, { headers })
      mensajeEstado.value = res.data?.mensaje || 'Respaldo restaurado exitosamente.'
      notificar('Respaldo JSON restaurado', 'exito')
      await cargarPerfilCuidador()
    } catch (err) {
      esError.value = true
      mensajeEstado.value = err.response?.data?.mensaje || 'El archivo JSON no tiene un formato válido.'
      notificar('Error al restaurar respaldo', 'alerta')
    } finally {
      cargandoImportacion.value = false
      e.target.value = ''
    }
  }

  reader.onerror = () => {
    esError.value = true
    mensajeEstado.value = 'Error al leer el archivo local.'
    cargandoImportacion.value = false
    e.target.value = ''
  }

  reader.readAsText(file)
}

const formatearFecha = (iso) => {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  } catch (_) {
    return String(iso).slice(0, 10)
  }
}

onMounted(() => {
  cargarPerfilCuidador()
})
</script>