<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import PageHeader from '@/components/common/PageHeader.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import Pagination from '@/components/common/Pagination.vue'
import Badge from '@/components/common/Badge.vue'
import Card from '@/components/ui/Card.vue'
import Table from '@/components/ui/Table.vue'
import Button from '@/components/ui/Button.vue'
import Modal from '@/components/ui/Modal.vue'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const auth = useAuthStore()
const uiStore = useUiStore()

const search = ref('')
const showModal = ref(false)
const verificandoConexion = ref(false)
const dispositivos = ref([])
const cargando = ref(false)

// Estado para eliminar / desvincular dispositivo
const showDeleteModal = ref(false)
const dispositivoAEliminar = ref(null)
const eliminando = ref(false)

let intervaloSync = null

const columns = [
  { key: 'nombre', label: 'Dispositivo' },
  { key: 'tipo', label: 'Conexión' },
  { key: 'usuario', label: 'Asignado a' },
  { key: 'bateria', label: 'Batería', align: 'center' },
  { key: 'estado', label: 'Estado', align: 'center' },
  { key: 'acciones', label: 'Acciones', align: 'right' }
]

const badgeVariant = (estado) => {
  if (estado === 'Conectado') return 'success'
  if (estado === 'Batería baja') return 'warning'
  return 'neutral'
}

const dispositivosFiltrados = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return dispositivos.value
  return dispositivos.value.filter(
    (d) =>
      String(d.nombre || '').toLowerCase().includes(q) ||
      String(d.tipo || '').toLowerCase().includes(q) ||
      String(d.usuario || '').toLowerCase().includes(q) ||
      String(d.estado || '').toLowerCase().includes(q)
  )
})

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

const cargarDispositivosReales = async (silencioso = false) => {
  if (!silencioso) cargando.value = true
  try {
    const headers = construirHeaders()
    const [resEstado, resPac] = await Promise.all([
      api.get('/dispositivo/estado', { headers }).catch(() => ({ data: { data: null } })),
      api.get('/pacientes', { headers }).catch(() => ({ data: [] }))
    ])

    const vivo = resEstado.data?.data || null
    const pacientes = Array.isArray(resPac.data) ? resPac.data : []
    const nombrePaciente = pacientes[0]?.nombre || auth.usuario?.nombre || 'Paciente Pulso'

    if (!vivo) {
      dispositivos.value = []
      return
    }

    const modelo = vivo.dispositivo || 'Galaxy Watch 6'
    const conectado = Boolean(vivo.conectado)
    const batNum = vivo.bateria?.valor !== undefined ? Number(vivo.bateria.valor) : NaN
    const bateriaTexto = conectado && !isNaN(batNum) ? `${batNum}%` : '--'

    let estadoTexto = 'Desconectado'
    if (conectado) {
      estadoTexto = !isNaN(batNum) && batNum <= 20 ? 'Batería baja' : 'Conectado'
    }

    dispositivos.value = [
      {
        id: String(vivo._id || modelo),
        nombre: modelo,
        tipo: 'Bluetooth → App Móvil',
        usuario: nombrePaciente,
        bateria: bateriaTexto,
        estado: estadoTexto,
        ultimaSync: vivo.updated_at || ''
      }
    ]
  } catch (_) {
    if (!silencioso) dispositivos.value = []
  } finally {
    if (!silencioso) cargando.value = false
  }
}

const abrirModalVincular = () => {
  showModal.value = true
}

const verificarConexionAhora = async () => {
  verificandoConexion.value = true
  try {
    await cargarDispositivosReales()
    const activo = dispositivos.value.find((d) => d.estado !== 'Desconectado')
    if (activo) {
      showModal.value = false
      uiStore.addToast({
        tipo: 'success',
        titulo: 'Reloj detectado',
        mensaje: `${activo.nombre} está conectado vía Bluetooth.`
      })
    } else {
      uiStore.addToast({
        tipo: 'warning',
        titulo: 'Sin señal Bluetooth aún',
        mensaje: 'Asegúrate de tener Bluetooth activo en el teléfono y abrir Pulso en ambos dispositivos.'
      })
    }
  } finally {
    verificandoConexion.value = false
  }
}

const confirmarEliminar = (dispositivo) => {
  dispositivoAEliminar.value = dispositivo
  showDeleteModal.value = true
}

const eliminarDispositivo = async () => {
  const disp = dispositivoAEliminar.value
  if (!disp || eliminando.value) return

  eliminando.value = true
  try {
    await api.delete('/dispositivo/estado', { headers: construirHeaders() })

    dispositivos.value = []
    uiStore.addToast({
      tipo: 'success',
      titulo: 'Dispositivo desvinculado',
      mensaje: `${disp.nombre} fue eliminado de tu lista de dispositivos.`
    })
    showDeleteModal.value = false
    dispositivoAEliminar.value = null
  } catch (error) {
    uiStore.addToast({
      tipo: 'error',
      titulo: 'No se pudo eliminar',
      mensaje: error.response?.data?.message || 'Ocurrió un error al desvincular el dispositivo.'
    })
  } finally {
    eliminando.value = false
  }
}

onMounted(() => {
  cargarDispositivosReales()
  intervaloSync = setInterval(() => cargarDispositivosReales(true), 5000)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
})
</script>

<template>
  <div>
    <PageHeader
      title="Dispositivos"
      subtitle="Wearables enlazados por Bluetooth a través de tu aplicación móvil Pulso"
      :breadcrumb="[{ label: 'Dashboard', to: '/' }, { label: 'Dispositivos' }]"
    >
      <template #actions>
        <Button
          variant="primary"
          @click="abrirModalVincular"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          <template #icon-left>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </template>
          Enlazar por Bluetooth
        </Button>
      </template>
    </PageHeader>

    <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <SearchBar v-model="search" placeholder="Buscar dispositivo..." />
        <FilterBar :filters="[{ label: 'Conexión' }, { label: 'Estado' }]" />
      </div>

      <div v-if="!cargando && dispositivosFiltrados.length === 0" class="py-12 text-center">
        <p class="text-base font-semibold text-[#1F3B3D]">No hay dispositivos enlazados aún</p>
        <p class="text-sm text-[#5C7678] mt-1 max-w-md mx-auto">
          Enlaza tu <strong>Samsung Galaxy Watch 6</strong> por Bluetooth con tu teléfono e inicia sesión en la app móvil <strong>Pulso</strong> para que aparezca aquí automáticamente.
        </p>
      </div>

      <template v-else>
        <Table :columns="columns" :rows="dispositivosFiltrados">
          <template #cell-estado="{ value }">
            <Badge :variant="badgeVariant(value)">{{ value }}</Badge>
          </template>
          <template #cell-bateria="{ value }">
            <span class="nums font-medium text-[#1F3B3D]">{{ value }}</span>
          </template>
          <template #cell-acciones="{ row }">
            <div class="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                @click="confirmarEliminar(row)"
                class="!text-[#D64545] hover:!bg-[#FDF2F2] hover:!text-[#B42318]"
              >
                <template #icon-left>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </template>
                Eliminar
              </Button>
            </div>
          </template>
        </Table>

        <Pagination
          :current-page="1"
          :total-pages="1"
          :total-items="dispositivosFiltrados.length"
        />
      </template>
    </Card>

    <!-- Modal de Instrucciones de Enlace Bluetooth -->
    <Modal v-model="showModal" title="Enlazar Smartwatch por Bluetooth" size="md">
      <div class="space-y-4 py-2 text-left">
        <p class="text-sm text-[#5C7678]">
          La sincronización funciona mediante Bluetooth directo entre tu reloj y tu teléfono móvil:
        </p>

        <ol class="space-y-2.5 text-sm text-[#1F3B3D] bg-[#F4F8F7] border border-[#DFE9E7] p-4 rounded-2xl list-decimal list-inside">
          <li>Activa el <strong>Bluetooth</strong> en tu teléfono y verifica que el <strong>Galaxy Watch 6</strong> esté enlazado en Galaxy Wearable.</li>
          <li>Abre la app <strong>Pulso</strong> en tu teléfono con esta misma cuenta (<strong>{{ obtenerEmailUsuarioActivo() || 'tu cuenta' }}</strong>).</li>
          <li>Abre <strong>Pulso</strong> en tu reloj; en cuanto envíe su primera lectura o latido Bluetooth, aparecerá como <strong>Conectado</strong>.</li>
        </ol>
      </div>

      <template #footer>
        <Button
          variant="ghost"
          @click="showModal = false"
          class="!text-[#5C7678] hover:!bg-[#E9F2F1] hover:!text-[#1F3B3D]"
        >
          Cerrar
        </Button>
        <Button
          variant="primary"
          :disabled="verificandoConexion"
          @click="verificarConexionAhora"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          {{ verificandoConexion ? 'Verificando...' : 'Verificar conexión ahora' }}
        </Button>
      </template>
    </Modal>

    <!-- Modal de Confirmación para Eliminar Dispositivo -->
    <Modal v-model="showDeleteModal" title="Desvincular dispositivo" size="sm">
      <div class="space-y-3 py-2">
        <p class="text-sm text-[#1F3B3D]">
          ¿Seguro que deseas eliminar <strong>{{ dispositivoAEliminar?.nombre }}</strong> de tu lista de dispositivos?
        </p>
        <p class="text-xs text-[#5C7678]">
          Volverá a aparecer automáticamente si la app móvil detecta el reloj conectado por Bluetooth nuevamente.
        </p>
      </div>

      <template #footer>
        <Button
          variant="ghost"
          :disabled="eliminando"
          @click="showDeleteModal = false"
          class="!text-[#5C7678] hover:!bg-[#E9F2F1]"
        >
          Cancelar
        </Button>
        <Button
          variant="primary"
          :disabled="eliminando"
          @click="eliminarDispositivo"
          class="!bg-[#D64545] hover:!bg-[#B42318] !text-white !border-transparent"
        >
          {{ eliminando ? 'Eliminando...' : 'Sí, eliminar' }}
        </Button>
      </template>
    </Modal>
  </div>
</template>