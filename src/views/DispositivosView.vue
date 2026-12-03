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
import { useUiStore } from '@/stores/ui'

const uiStore = useUiStore()
const search = ref('')
const showModal = ref(false)
const generandoCodigo = ref(false)
const codigoVinculacion = ref('')
const dispositivos = ref([])
const cargando = ref(false)

// Estado para eliminar / desvincular dispositivo
const showDeleteModal = ref(false)
const dispositivoAEliminar = ref(null)
const eliminando = ref(false)
const ocultosLocales = ref(
  new Set(JSON.parse(localStorage.getItem('pulso_dispositivos_ocultos') || '[]'))
)

let intervaloSync = null

const columns = [
  { key: 'nombre', label: 'Dispositivo' },
  { key: 'tipo', label: 'Tipo' },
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
      String(d.usuario || '').toLowerCase().includes(q)
  )
})

const guardarOcultos = () => {
  localStorage.setItem(
    'pulso_dispositivos_ocultos',
    JSON.stringify(Array.from(ocultosLocales.value))
  )
}

const cargarDispositivosReales = async () => {
  cargando.value = true
  try {
    const [resDisp, resMed, resPac] = await Promise.all([
      api.get('/smartwatch/dispositivos').catch(() => ({ data: [] })),
      api.get('/mediciones').catch(() => ({ data: [] })),
      api.get('/pacientes').catch(() => ({ data: [] }))
    ])

    const vinculados = Array.isArray(resDisp.data) ? resDisp.data : []
    const mediciones = resMed.data?.data || resMed.data || []
    const pacientes = Array.isArray(resPac.data) ? resPac.data : []
    const nombrePaciente = pacientes[0]?.nombre || 'Paciente Pulso'

    const mapa = new Map()
    let clavePrincipal = null

    // 1. Relojes vinculados desde /api/smartwatch/dispositivos
    for (const v of vinculados) {
      const modelo = v.modelo_reloj || 'Smartwatch Wear OS'
      const id = String(v._id || modelo)
      if (ocultosLocales.value.has(id) || ocultosLocales.value.has(modelo)) continue

      if (!clavePrincipal) clavePrincipal = modelo
      mapa.set(modelo, {
        id,
        rawId: v._id || null,
        nombre: modelo,
        tipo: 'Smartwatch Wear OS',
        usuario: nombrePaciente,
        bateria: '--',
        estado: 'Conectado'
      })
    }

    // 2. Telemetría real desde /api/mediciones (unificada al dispositivo principal sin duplicar filas)
    if (Array.isArray(mediciones)) {
      for (const m of mediciones) {
        const origenMed = m.origen || 'Smartwatch Wear OS'
        const targetKey = clavePrincipal && mapa.has(clavePrincipal) ? clavePrincipal : origenMed

        if (ocultosLocales.value.has(targetKey)) continue

        if (!mapa.has(targetKey) && (m.origen || String(m.notas || '').toLowerCase().includes('smartwatch'))) {
          mapa.set(targetKey, {
            id: targetKey,
            rawId: null,
            nombre: targetKey,
            tipo: 'Smartwatch Wear OS',
            usuario: nombrePaciente,
            bateria: '--',
            estado: 'Conectado'
          })
        }

        if (mapa.has(targetKey) && m.tipo_medicion === 'Batería smartwatch' && m.valor) {
          const bat = Number(m.valor)
          const item = mapa.get(targetKey)
          item.bateria = `${bat}%`
          item.estado = !isNaN(bat) && bat <= 20 ? 'Batería baja' : 'Conectado'
        }
      }
    }

    dispositivos.value = Array.from(mapa.values())
  } catch (_) {
    dispositivos.value = []
  } finally {
    cargando.value = false
  }
}

const abrirModalVincular = async () => {
  ocultosLocales.value.clear()
  guardarOcultos()

  showModal.value = true
  codigoVinculacion.value = ''
  generandoCodigo.value = true

  try {
    const res = await api.post('/smartwatch/generar-codigo')
    codigoVinculacion.value = res.data?.codigo || ''
  } catch (error) {
    uiStore.addToast({
      tipo: 'error',
      titulo: 'Error al generar código',
      mensaje: error.response?.data?.mensaje || 'No se pudo generar el código de vinculación.'
    })
  } finally {
    generandoCodigo.value = false
  }
}

const cerrarYActualizar = async () => {
  showModal.value = false
  await cargarDispositivosReales()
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
    if (disp.rawId) {
      await api.delete(`/smartwatch/dispositivos/${disp.rawId}`).catch(async () => {
        await api.post('/smartwatch/desvincular', { id: disp.rawId, modelo_reloj: disp.nombre })
      })
    } else {
      await api.post('/smartwatch/desvincular', { modelo_reloj: disp.nombre }).catch(() => {})
    }

    ocultosLocales.value.add(disp.id)
    ocultosLocales.value.add(disp.nombre)
    guardarOcultos()

    dispositivos.value = dispositivos.value.filter(
      (d) => d.id !== disp.id && d.nombre !== disp.nombre
    )

    uiStore.addToast({
      tipo: 'success',
      titulo: 'Dispositivo eliminado',
      mensaje: `${disp.nombre} fue desvinculado correctamente.`
    })
    showDeleteModal.value = false
    dispositivoAEliminar.value = null
  } catch (error) {
    uiStore.addToast({
      tipo: 'error',
      titulo: 'No se pudo eliminar',
      mensaje: error.response?.data?.mensaje || 'Ocurrió un error al desvincular el dispositivo.'
    })
  } finally {
    eliminando.value = false
  }
}

onMounted(() => {
  cargarDispositivosReales()
  intervaloSync = setInterval(cargarDispositivosReales, 10000)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
})
</script>

<template>
  <div>
    <PageHeader
      title="Dispositivos"
      subtitle="Wearables y equipos médicos vinculados a Pulso"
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
          Vincular dispositivo
        </Button>
      </template>
    </PageHeader>

    <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <SearchBar v-model="search" placeholder="Buscar dispositivo..." />
        <FilterBar :filters="[{ label: 'Tipo' }, { label: 'Estado' }]" />
      </div>

      <div v-if="!cargando && dispositivosFiltrados.length === 0" class="py-12 text-center">
        <p class="text-base font-semibold text-[#1F3B3D]">No hay dispositivos vinculados aún</p>
        <p class="text-sm text-[#5C7678] mt-1">
          Haz clic en <strong>Vincular dispositivo</strong> para obtener tu código de 6 dígitos e ingresarlo en el smartwatch.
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

    <!-- Modal de Vinculación -->
    <Modal v-model="showModal" title="Vincular Smartwatch Wear OS" size="md">
      <div class="space-y-4 text-center py-2">
        <p class="text-sm text-[#5C7678]">
          Abre la aplicación <strong>Pulso</strong> en tu reloj inteligente e ingresa este código de 6 dígitos:
        </p>

        <div v-if="generandoCodigo" class="py-6 text-sm font-medium text-[#2D6E73]">
          Generando código de vinculación...
        </div>

        <div
          v-else-if="codigoVinculacion"
          class="flex items-center justify-center gap-2 bg-[#F4F8F7] border border-[#DFE9E7] py-5 px-4 rounded-2xl"
        >
          <span
            v-for="(digito, idx) in codigoVinculacion.split('')"
            :key="idx"
            class="w-11 h-14 flex items-center justify-center bg-white border-2 border-[#2D6E73] rounded-xl text-2xl font-extrabold text-[#2D6E73] shadow-2xs"
          >
            {{ digito }}
          </span>
        </div>

        <div v-else class="py-4 text-sm text-[#D64545]">
          No se pudo obtener el código. Intenta nuevamente.
        </div>

        <p class="text-xs text-[#5C7678]">
          El código tiene una vigencia de 10 minutos y asociará el reloj automáticamente a tu cuenta.
        </p>
      </div>

      <template #footer>
        <Button
          variant="ghost"
          @click="abrirModalVincular"
          class="!text-[#5C7678] hover:!bg-[#E9F2F1] hover:!text-[#1F3B3D]"
        >
          Generar nuevo código
        </Button>
        <Button
          variant="primary"
          @click="cerrarYActualizar"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          Listo, verificar reloj
        </Button>
      </template>
    </Modal>

    <!-- Modal de Confirmación para Eliminar Dispositivo -->
    <Modal v-model="showDeleteModal" title="Desvincular dispositivo" size="sm">
      <div class="space-y-3 py-2">
        <p class="text-sm text-[#1F3B3D]">
          ¿Seguro que deseas eliminar <strong>{{ dispositivoAEliminar?.nombre }}</strong> de tu lista de dispositivos conectados?
        </p>
        <p class="text-xs text-[#5C7678]">
          Podrás volver a vincularlo en cualquier momento generando un nuevo código de 6 dígitos.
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