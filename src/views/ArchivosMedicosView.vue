<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import PageHeader from '@/components/common/PageHeader.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import Pagination from '@/components/common/Pagination.vue'
import Badge from '@/components/common/Badge.vue'
import Card from '@/components/ui/Card.vue'
import Table from '@/components/ui/Table.vue'
import Button from '@/components/ui/Button.vue'
import Modal from '@/components/ui/Modal.vue'
import Input from '@/components/ui/Input.vue'

const archivos = ref([])
const pacientes = ref([])
const cargando = ref(false)
const subiendo = ref(false)
const search = ref('')
const filtroTipo = ref('')
const filtroPaciente = ref('')
const showModal = ref(false)
const mensajeError = ref('')
const mensajeExito = ref('')

// Formulario de subida
const pacienteSeleccionado = ref('')
const nombrePersonalizado = ref('')
const archivoSeleccionado = ref(null)
const inputArchivoRef = ref(null)

// Paginación real
const paginaActual = ref(1)
const itemsPorPagina = 8

const columns = [
  { key: 'nombre', label: 'Archivo' },
  { key: 'usuario', label: 'Paciente' },
  { key: 'tipo', label: 'Tipo', align: 'center' },
  { key: 'tamano', label: 'Tamaño', align: 'center' },
  { key: 'fecha', label: 'Fecha' },
  { key: 'acciones', label: '', align: 'right' }
]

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

const formatearTamano = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 KB'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const detectarExtension = (nombreArchivo, mimeType) => {
  if (nombreArchivo && nombreArchivo.includes('.')) {
    return nombreArchivo.split('.').pop().toUpperCase()
  }
  if (mimeType) {
    if (mimeType.includes('pdf')) return 'PDF'
    if (mimeType.includes('image')) return 'IMG'
  }
  return 'DOC'
}

const cargarDatos = async () => {
  cargando.value = true
  const email = obtenerEmailCuidador()
  const headers = { 'x-user-email': email, 'Cache-Control': 'no-cache' }

  try {
    const [resArchivos, resPacientes] = await Promise.all([
      api.get('/archivos', { headers }).catch(() => ({ data: [] })),
      api.get('/pacientes', { headers }).catch(() => ({ data: [] }))
    ])

    const listaArchivos = resArchivos.data?.data || resArchivos.data || []
    archivos.value = Array.isArray(listaArchivos) ? listaArchivos : []

    const listaPacientes = resPacientes.data?.data || resPacientes.data || []
    pacientes.value = Array.isArray(listaPacientes) ? listaPacientes : []

    if (!pacienteSeleccionado.value && pacientes.value.length > 0) {
      pacienteSeleccionado.value = pacientes.value[0].nombre
    }
  } catch (_) {
    mensajeError.value = 'No se pudieron cargar los archivos médicos.'
  } finally {
    cargando.value = false
  }
}

const seleccionarArchivo = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  if (file.size > 8 * 1024 * 1024) {
    mensajeError.value = 'El archivo supera el límite máximo de 8 MB.'
    return
  }

  mensajeError.value = ''
  archivoSeleccionado.value = file
  if (!nombrePersonalizado.value.trim()) {
    nombrePersonalizado.value = file.name
  }
}

const manejarDrop = (event) => {
  const file = event.dataTransfer?.files?.[0]
  if (!file) return
  if (file.size > 8 * 1024 * 1024) {
    mensajeError.value = 'El archivo supera el límite máximo de 8 MB.'
    return
  }
  mensajeError.value = ''
  archivoSeleccionado.value = file
  if (!nombrePersonalizado.value.trim()) {
    nombrePersonalizado.value = file.name
  }
}

const convertirABase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = (err) => reject(err)
    reader.readAsDataURL(file)
  })
}

const abrirModalSubida = () => {
  mensajeError.value = ''
  nombrePersonalizado.value = ''
  archivoSeleccionado.value = null
  if (pacientes.value.length > 0 && !pacienteSeleccionado.value) {
    pacienteSeleccionado.value = pacientes.value[0].nombre
  }
  showModal.value = true
}

const subirArchivo = async () => {
  if (!pacienteSeleccionado.value.trim()) {
    mensajeError.value = 'Selecciona o escribe el nombre del paciente.'
    return
  }
  if (!archivoSeleccionado.value) {
    mensajeError.value = 'Selecciona un archivo médico desde tu dispositivo.'
    return
  }

  subiendo.value = true
  mensajeError.value = ''
  const email = obtenerEmailCuidador()

  try {
    const base64Data = await convertirABase64(archivoSeleccionado.value)
    const nombreFinal =
      nombrePersonalizado.value.trim() || archivoSeleccionado.value.name
    const extension = detectarExtension(
      archivoSeleccionado.value.name,
      archivoSeleccionado.value.type
    )

    await api.post(
      '/archivos',
      {
        nombre: nombreFinal,
        usuario: pacienteSeleccionado.value.trim(),
        tipo: extension,
        mime_type: archivoSeleccionado.value.type || 'application/octet-stream',
        tamano: formatearTamano(archivoSeleccionado.value.size),
        contenido_base64: base64Data
      },
      { headers: { 'x-user-email': email } }
    )

    mensajeExito.value = 'Archivo médico guardado correctamente.'
    showModal.value = false
    archivoSeleccionado.value = null
    nombrePersonalizado.value = ''
    await cargarDatos()
  } catch (err) {
    mensajeError.value =
      err.response?.data?.mensaje || 'Error al subir el archivo médico.'
  } finally {
    subiendo.value = false
  }
}

const descargarArchivo = (row) => {
  if (!row.contenido_base64) {
    mensajeError.value = 'Este registro no contiene un archivo descargable.'
    return
  }
  const link = document.createElement('a')
  link.href = row.contenido_base64
  link.download = row.nombre || 'estudio_medico'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const eliminarArchivo = async (row) => {
  const id = row.id || row._id
  if (!id) return
  const email = obtenerEmailCuidador()

  try {
    await api.delete(`/archivos/${id}`, {
      headers: { 'x-user-email': email }
    })
    mensajeExito.value = 'Archivo eliminado correctamente.'
    await cargarDatos()
  } catch (_) {
    mensajeError.value = 'No se pudo eliminar el archivo.'
  }
}

const tiposDisponibles = computed(() => {
  const set = new Set(archivos.value.map((a) => a.tipo).filter(Boolean))
  return Array.from(set)
})

const pacientesDisponibles = computed(() => {
  const set = new Set(archivos.value.map((a) => a.usuario).filter(Boolean))
  return Array.from(set)
})

const archivosFiltrados = computed(() => {
  return archivos.value.filter((item) => {
    const q = search.value.trim().toLowerCase()
    const coincideTexto =
      !q ||
      String(item.nombre || '').toLowerCase().includes(q) ||
      String(item.usuario || '').toLowerCase().includes(q)

    const coincideTipo = !filtroTipo.value || item.tipo === filtroTipo.value
    const coincidePaciente =
      !filtroPaciente.value || item.usuario === filtroPaciente.value

    return coincideTexto && coincideTipo && coincidePaciente
  })
})

const totalPaginas = computed(() =>
  Math.max(1, Math.ceil(archivosFiltrados.value.length / itemsPorPagina))
)

const archivosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina
  return archivosFiltrados.value.slice(inicio, inicio + itemsPorPagina)
})

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div>
    <PageHeader
      title="Archivos Médicos"
      subtitle="Estudios, imágenes y documentos clínicos"
      :breadcrumb="[{ label: 'Dashboard', to: '/' }, { label: 'Archivos Médicos' }]"
    >
      <template #actions>
        <Button
          variant="primary"
          @click="abrirModalSubida"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          <template #icon-left>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </template>
          Subir archivo
        </Button>
      </template>
    </PageHeader>

    <div
      v-if="mensajeExito"
      class="mb-4 p-3.5 rounded-xl bg-[#E6F5EC] border border-[#3FA672]/30 text-[#1F3B3D] text-sm font-medium"
    >
      {{ mensajeExito }}
    </div>
    <div
      v-if="mensajeError"
      class="mb-4 p-3.5 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-[#D64545] text-sm font-medium"
    >
      {{ mensajeError }}
    </div>

    <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <SearchBar v-model="search" placeholder="Buscar archivo o paciente..." />
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="filtroTipo"
            class="px-3 py-2 rounded-xl border border-[#DFE9E7] text-xs font-medium text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
          >
            <option value="">Todos los tipos</option>
            <option v-for="t in tiposDisponibles" :key="t" :value="t">{{ t }}</option>
          </select>

          <select
            v-model="filtroPaciente"
            class="px-3 py-2 rounded-xl border border-[#DFE9E7] text-xs font-medium text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
          >
            <option value="">Todos los pacientes</option>
            <option v-for="p in pacientesDisponibles" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>
      </div>

      <div v-if="cargando" class="py-12 text-center text-sm text-[#5C7678]">
        Cargando archivos médicos...
      </div>

      <div v-else-if="archivosFiltrados.length === 0" class="py-12 text-center">
        <p class="text-sm font-medium text-[#1F3B3D]">No hay archivos médicos registrados todavía.</p>
        <p class="text-xs text-[#5C7678] mt-1">
          Sube recetas, resultados de laboratorio, radiografías o estudios clínicos de tu paciente.
        </p>
      </div>

      <template v-else>
        <Table :columns="columns" :rows="archivosPaginados">
          <template #cell-nombre="{ row }">
            <div class="flex items-center gap-2.5">
              <div class="h-8 w-8 rounded-lg bg-[#E9F2F1] flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2D6E73]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <span class="font-medium text-[#1F3B3D] truncate">{{ row.nombre }}</span>
            </div>
          </template>
          <template #cell-tipo="{ value }">
            <Badge variant="neutral" class="!bg-[#E9F2F1] !text-[#2D6E73] !border-[#DFE9E7]">{{ value }}</Badge>
          </template>
          <template #cell-acciones="{ row }">
            <div class="flex justify-end gap-1">
              <button
                type="button"
                title="Descargar archivo"
                @click="descargarArchivo(row)"
                class="h-8 w-8 flex items-center justify-center rounded-lg text-[#5C7678] hover:bg-[#E9F2F1] hover:text-[#2D6E73] transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M7.5 10.5L12 15m0 0l4.5-4.5M12 15V3" />
                </svg>
              </button>
              <button
                type="button"
                title="Eliminar archivo"
                @click="eliminarArchivo(row)"
                class="h-8 w-8 flex items-center justify-center rounded-lg text-[#5C7678] hover:bg-[#FDECEC] hover:text-[#D64545] transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          </template>
        </Table>

        <Pagination
          :current-page="paginaActual"
          :total-pages="totalPaginas"
          :total-items="archivosFiltrados.length"
          @update:current-page="paginaActual = $event"
        />
      </template>
    </Card>

    <Modal v-model="showModal" title="Subir archivo médico" size="md">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-[#1F3B3D] mb-1.5">Paciente *</label>
          <select
            v-if="pacientes.length > 0"
            v-model="pacienteSeleccionado"
            class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
          >
            <option value="" disabled>Selecciona un paciente...</option>
            <option v-for="p in pacientes" :key="p.id || p._id" :value="p.nombre">
              {{ p.nombre }}
            </option>
          </select>
          <Input
            v-else
            v-model="pacienteSeleccionado"
            placeholder="Nombre del paciente"
          />
        </div>

        <Input
          v-model="nombrePersonalizado"
          label="Nombre del archivo *"
          placeholder="Ej. Estudio_sangre_junio.pdf"
        />

        <label
          class="block"
          @dragover.prevent
          @drop.prevent="manejarDrop"
        >
          <span class="block text-sm font-medium text-[#1F3B3D] mb-1.5">Archivo (PDF, JPG, PNG, DOC - Máx. 8 MB) *</span>
          <input
            ref="inputArchivoRef"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            class="hidden"
            @change="seleccionarArchivo"
          />
          <div
            @click="inputArchivoRef?.click()"
            class="border-2 border-dashed rounded-xl py-8 px-4 flex flex-col items-center justify-center transition-colors cursor-pointer"
            :class="
              archivoSeleccionado
                ? 'border-[#2D6E73] bg-[#E9F2F1] text-[#2D6E73]'
                : 'border-[#DFE9E7] text-[#5C7678] hover:border-[#4A9C9C] hover:text-[#2D6E73] hover:bg-[#F4F8F7]'
            "
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span v-if="archivoSeleccionado" class="text-xs font-semibold text-center text-[#1F3B3D]">
              {{ archivoSeleccionado.name }} ({{ formatearTamano(archivoSeleccionado.size) }})
            </span>
            <span v-else class="text-xs">Arrastra un archivo o haz clic para seleccionar</span>
          </div>
        </label>
      </div>
      <template #footer>
        <Button
          variant="ghost"
          @click="showModal = false"
          class="!text-[#5C7678] hover:!bg-[#E9F2F1] hover:!text-[#1F3B3D]"
        >
          Cancelar
        </Button>
        <Button
          variant="primary"
          :disabled="subiendo"
          @click="subirArchivo"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          {{ subiendo ? 'Subiendo...' : 'Subir archivo' }}
        </Button>
      </template>
    </Modal>
  </div>
</template>