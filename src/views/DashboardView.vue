<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '@/services/api'
import PageHeader from '@/components/common/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/common/Badge.vue'
import Button from '@/components/ui/Button.vue'

const mediciones = ref([])
const smartwatchEstado = ref(null)
const medicamentosRaw = ref([])
const eventosRaw = ref([])
const notificacionesRaw = ref([])
const nombreUsuarioActivo = ref('Paciente')
const sincronizando = ref(false)

let cargando = false
let intervaloDashboard = null

const obtenerEmailUsuarioActivo = () => {
  try {
    for (const key of ['user', 'usuario', 'pulso_user', 'auth_user']) {
      const userJson = localStorage.getItem(key)
      if (!userJson) continue
      const parsed = JSON.parse(userJson)
      const u = parsed.usuario || parsed.user || parsed
      if (u?.nombre || u?.name) {
        nombreUsuarioActivo.value = u.nombre || u.name
      }
      const mail = u?.email || u?.correo
      if (mail) return String(mail).trim().toLowerCase()
    }
  } catch (_) {}

  const directMail =
    localStorage.getItem('user_email') ||
    localStorage.getItem('email') ||
    localStorage.getItem('correo')

  return directMail ? String(directMail).trim().toLowerCase() : ''
}

const cargarDashboard = async () => {
  if (cargando) return
  cargando = true
  sincronizando.value = true

  const email = obtenerEmailUsuarioActivo()
  const headers = {
    'Cache-Control': 'no-cache',
    ...(email ? { 'x-user-email': email } : {})
  }

  try {
    const [resMediciones, resWatch, resMeds, resEventos, resNotifs] = await Promise.all([
      api.get('/mediciones', { headers }).catch(() => ({ data: [] })),
      api.get('/smartwatch/estado', { headers }).catch(() =>
        api.get('/smartwatch/telemetria', { headers }).catch(() => ({ data: null }))
      ),
      api.get('/medicamentos', { headers }).catch(() => ({ data: [] })),
      api.get('/eventos', { headers }).catch(() => ({ data: [] })),
      api.get('/notificaciones', { headers }).catch(() => ({ data: [] }))
    ])

    const listaMediciones = resMediciones.data?.data || resMediciones.data || []
    mediciones.value = Array.isArray(listaMediciones) ? listaMediciones : []

    const rawWatch = resWatch?.data?.data || resWatch?.data || null
    smartwatchEstado.value = Array.isArray(rawWatch)
      ? rawWatch[rawWatch.length - 1] || null
      : rawWatch

    const listaMeds = resMeds.data?.data || resMeds.data || []
    medicamentosRaw.value = Array.isArray(listaMeds) ? listaMeds : []

    const listaEventos = resEventos.data?.data || resEventos.data || []
    eventosRaw.value = Array.isArray(listaEventos) ? listaEventos : []

    const listaNotifs = resNotifs.data?.data || resNotifs.data || []
    notificacionesRaw.value = Array.isArray(listaNotifs) ? listaNotifs : []
  } catch (_) {
  } finally {
    cargando = false
    sincronizando.value = false
  }
}

const buscarUltimaMedicion = (patronRegex) => {
  const filtradas = mediciones.value.filter((m) =>
    patronRegex.test(String(m.tipo_medicion || m.tipo || ''))
  )
  if (filtradas.length === 0) return null

  return [...filtradas].sort((a, b) => {
    const fechaA = String(a.fecha_hora || a.created_at || '')
    const fechaB = String(b.fecha_hora || b.created_at || '')
    return fechaA.localeCompare(fechaB)
  })[filtradas.length - 1]
}

const limpiarNumero = (val) => {
  if (val === null || val === undefined || val === '') return null
  const num = parseFloat(String(val).replace(/[^\d.]/g, ''))
  return isNaN(num) ? null : num
}

const formatearFechaWatch = (ts) => {
  if (!ts) return 'Sincronizado vía app móvil'
  const normalizado =
    typeof ts === 'string'
      ? ts.replace(/(\.\d{3})\d+(Z|[+-]\d{2}:\d{2})$/, '$1$2')
      : ts
  const d = new Date(normalizado)
  if (isNaN(d.getTime())) return String(ts)

  const hoy = new Date()
  const esHoy =
    d.getDate() === hoy.getDate() &&
    d.getMonth() === hoy.getMonth() &&
    d.getFullYear() === hoy.getFullYear()

  const hora = d.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  if (esHoy) return `Hoy · ${hora}`

  const fecha = d.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short'
  })
  return `${fecha} · ${hora}`
}

const vitals = computed(() => {
  const watch = smartwatchEstado.value || {}

  const fcMed = buscarUltimaMedicion(/card|pulso|ritmo/i)
  const oxMed = buscarUltimaMedicion(/ox|spo2/i)
  const pasosMed = buscarUltimaMedicion(/paso/i)
  const batMed = buscarUltimaMedicion(/bater|reloj|dispositivo/i)

  const bpmVal = limpiarNumero(watch.bpm) ?? limpiarNumero(fcMed?.valor)
  const spo2Val = limpiarNumero(watch.spo2) ?? limpiarNumero(oxMed?.valor)
  const pasosVal = limpiarNumero(watch.pasos) ?? limpiarNumero(pasosMed?.valor)
  const bateriaVal = limpiarNumero(watch.bateria) ?? limpiarNumero(batMed?.valor)

  const watchHora = watch.timestamp || watch.updated_at || watch.fecha_hora
  const modeloReloj = watch.modelo_reloj || 'Galaxy Watch 6'
  const hayEmergencia = Boolean(watch.emergencia_activa || watch.sos_activo)

  return [
    {
      label: 'Frecuencia cardíaca',
      value: bpmVal !== null && bpmVal > 0 ? Math.round(bpmVal) : '--',
      unit: 'bpm',
      status: bpmVal !== null && bpmVal > 0 ? (bpmVal > 120 || bpmVal < 45 ? 'alert' : 'normal') : 'empty',
      bg: 'bg-[#FDECEC]',
      color: 'text-[#D64545]',
      trend: watch.bpm
        ? `Reloj · ${formatearFechaWatch(watchHora)}`
        : fcMed?.fecha_hora
          ? `Última lectura · ${formatearFechaWatch(fcMed.fecha_hora)}`
          : 'Sin lecturas registradas'
    },
    {
      label: 'Oxígeno en sangre',
      value: spo2Val !== null && spo2Val > 0 ? Math.round(spo2Val) : '--',
      unit: '%SpO₂',
      status: spo2Val !== null && spo2Val > 0 ? (spo2Val < 92 ? 'alert' : 'normal') : 'empty',
      bg: 'bg-[#E9F2F1]',
      color: 'text-[#2D6E73]',
      trend: watch.spo2
        ? `Reloj · ${formatearFechaWatch(watchHora)}`
        : oxMed?.fecha_hora
          ? `Última lectura · ${formatearFechaWatch(oxMed.fecha_hora)}`
          : 'Sin lecturas registradas'
    },
    {
      label: 'Pasos diarios',
      value: pasosVal !== null ? Math.round(pasosVal).toLocaleString('es-MX') : '--',
      unit: 'pasos',
      status: pasosVal !== null ? 'normal' : 'empty',
      bg: 'bg-[#E6F5EC]',
      color: 'text-[#3FA672]',
      trend: watch.pasos !== undefined
        ? `Reloj · ${formatearFechaWatch(watchHora)}`
        : pasosMed?.fecha_hora
          ? `Última lectura · ${formatearFechaWatch(pasosMed.fecha_hora)}`
          : 'Sin lecturas registradas'
    },
    {
      label: 'Estado del dispositivo',
      value: bateriaVal !== null ? Math.round(bateriaVal) : '--',
      unit: '% batería',
      status: hayEmergencia ? 'alert' : bateriaVal !== null ? 'normal' : 'empty',
      bg: hayEmergencia ? 'bg-[#FDECEC]' : 'bg-[#E9F2F1]',
      color: hayEmergencia ? 'text-[#D64545]' : 'text-[#2D6E73]',
      trend: hayEmergencia
        ? '¡Alerta SOS activa!'
        : bateriaVal !== null
          ? `${modeloReloj} · ${formatearFechaWatch(watchHora || batMed?.fecha_hora)}`
          : 'Sin lecturas de reloj'
    }
  ]
})

const medicamentos = computed(() => {
  return medicamentosRaw.value.slice(0, 4).map((m) => ({
    nombre: `${m.nombre || 'Medicamento'} ${m.dosis || ''} ${m.unidad || ''}`.trim(),
    usuario: m.instrucciones || nombreUsuarioActivo.value,
    hora: Array.isArray(m.horas) && m.horas.length > 0 ? m.horas[0] : '--:--'
  }))
})

const eventos = computed(() => {
  return eventosRaw.value.slice(0, 4).map((e) => ({
    titulo: e.titulo || 'Evento',
    usuario: e.descripcion || e.tipo || nombreUsuarioActivo.value,
    fecha: e.fecha ? String(e.fecha).slice(0, 10) : 'Pendiente'
  }))
})

const notificaciones = computed(() => {
  return notificacionesRaw.value.slice(0, 4).map((n) => ({
    texto: n.titulo || n.mensaje || 'Notificación',
    usuario: n.mensaje || nombreUsuarioActivo.value,
    tono: n.tipo === 'alerta' ? 'danger' : n.leida ? 'success' : 'warning'
  }))
})

const chartData = computed(() => {
  const lecturasFC = mediciones.value
    .filter((m) => /card|pulso|ritmo/i.test(String(m.tipo_medicion || m.tipo || '')))
    .slice(-12)

  const puntos = lecturasFC
    .map((m) => {
      let horaLabel = ''
      if (m.fecha_hora) {
        const norm = String(m.fecha_hora).replace(/(\.\d{3})\d+(Z|[+-]\d{2}:\d{2})$/, '$1$2')
        const d = new Date(norm)
        horaLabel = !isNaN(d.getTime())
          ? d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
          : String(m.fecha_hora).slice(11, 16)
      }
      return {
        valor: limpiarNumero(m.valor),
        hora: horaLabel
      }
    })
    .filter((item) => item.valor !== null && item.valor > 0)

  const watchBpm = limpiarNumero(smartwatchEstado.value?.bpm)
  if (watchBpm && watchBpm > 0) {
    let horaActual = ''
    const ts = smartwatchEstado.value?.timestamp
    if (ts) {
      const norm = typeof ts === 'string' ? ts.replace(/(\.\d{3})\d+(Z|[+-]\d{2}:\d{2})$/, '$1$2') : ts
      const d = new Date(norm)
      if (!isNaN(d.getTime())) {
        horaActual = d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
      }
    }
    if (puntos.length === 0 || puntos[puntos.length - 1].valor !== watchBpm) {
      puntos.push({ valor: watchBpm, hora: horaActual })
    }
  }

  return puntos.slice(-12)
})

const chartWidth = 640
const chartHeight = 160

const linePath = computed(() => {
  const pts = chartData.value
  if (pts.length < 2) return ''
  const vals = pts.map((p) => p.valor)
  const max = Math.max(...vals)
  const min = Math.min(...vals)
  const range = max - min || 1
  const stepX = chartWidth / (pts.length - 1)
  const toY = (v) => chartHeight - ((v - min) / range) * (chartHeight - 24) - 12

  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${toY(p.valor)}`).join(' ')
})

const areaPath = computed(() => {
  if (!linePath.value) return ''
  return `${linePath.value} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`
})

const chartCircles = computed(() => {
  const pts = chartData.value
  if (pts.length === 0) return []
  const vals = pts.map((p) => p.valor)
  const max = Math.max(...vals)
  const min = Math.min(...vals)
  const range = max - min || 1
  const stepX = pts.length > 1 ? chartWidth / (pts.length - 1) : chartWidth / 2
  const toY = (v) => chartHeight - ((v - min) / range) * (chartHeight - 24) - 12

  return pts.map((p, i) => ({
    cx: i * stepX,
    cy: toY(p.valor)
  }))
})

onMounted(() => {
  cargarDashboard()
  intervaloDashboard = setInterval(cargarDashboard, 3000)
})

onUnmounted(() => {
  if (intervaloDashboard) clearInterval(intervaloDashboard)
})
// Dentro del <script setup> de tu DashboardView.vue (Inicio)
const cargarDatosInicio = async () => {
  const headers = { 'x-user-email': emailUsuario, 'Cache-Control': 'no-cache' }

  const [resEstado, resMediciones] = await Promise.all([
    api.get('/dispositivo/estado', { headers }),
    api.get('/mediciones', { headers })
  ])

  const vivo = resEstado.data?.data || {}
  const historial = resMediciones.data?.data || []

  // 1) Las 4 tarjetas superiores leen el estado en vivo del Galaxy Watch 6
  frecuenciaCardiaca.value = vivo.frecuencia_cardiaca?.valor || '--'
  horaFrecuencia.value = vivo.frecuencia_cardiaca?.fecha_hora || 'Sin lecturas'

  oxigenoSangre.value = vivo.oxigeno_sangre?.valor || '--'
  horaOxigeno.value = vivo.oxigeno_sangre?.fecha_hora || 'Sin lecturas'

  pasosDiarios.value = vivo.pasos_diarios?.valor || '0'
  horaPasos.value = vivo.pasos_diarios?.fecha_hora || 'Hoy'

  bateriaReloj.value = vivo.bateria?.valor || '--'
  dispositivoNombre.value = vivo.dispositivo || 'Galaxy Watch 6'
  dispositivoConectado.value = Boolean(vivo.conectado)

  // 2) La gráfica toma las últimas 12 lecturas significativas de Frecuencia Cardíaca en orden cronológico
  const lecturasPulso = historial
    .filter(m => /cardíaca|cardiaca|pulso/i.test(String(m.tipo_medicion || '')))
    .slice(0, 12)
    .reverse()

  puntosGrafica.value = lecturasPulso.map(m => ({
    hora: String(m.fecha_hora || '').slice(11, 16) || '--:--',
    valor: Number(m.valor) || 0
  }))
}
</script>

<template>
  <div>
    <PageHeader title="Inicio" subtitle="Resumen general del estado de salud">
      <template #actions>
        <Button variant="outline" size="md" @click="cargarDashboard" class="!border-[#DFE9E7] !text-[#1F3B3D] hover:!bg-[#E9F2F1]">
          <template #icon-left>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2D6E73]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </template>
          Actualizar
        </Button>
        <RouterLink to="/usuarios">
          <Button variant="primary" size="md" class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent">
            <template #icon-left>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </template>
            Agregar usuario
          </Button>
        </RouterLink>
      </template>
    </PageHeader>

    <!-- Tarjetas de signos vitales -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div
        v-for="vital in vitals"
        :key="vital.label"
        class="bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] shadow-soft p-5 hover:shadow-card transition-shadow"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="h-11 w-11 rounded-xl flex items-center justify-center" :class="vital.bg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :class="vital.color" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path v-if="vital.label.includes('cardíaca')" stroke-linecap="round" stroke-linejoin="round" d="M2 12h4l1.5-4L12 18l2-9 1.5 3H22" />
              <path v-else-if="vital.label.includes('Oxígeno')" stroke-linecap="round" stroke-linejoin="round" d="M12 2.25s6 6.06 6 10.5a6 6 0 11-12 0c0-4.44 6-10.5 6-10.5z" />
              <path v-else-if="vital.label.includes('Pasos')" stroke-linecap="round" stroke-linejoin="round" d="M6 3.5c1.5 0 2.25 1 2.25 2.25S7.5 8 6 8s-2.25-1-2.25-1.25S4.5 3.5 6 3.5zM15 10.5c1.5 0 2.25 1 2.25 2.25S16.5 15 15 15s-2.25-1-2.25-1.25.75-3.25 2.25-3.25zM4.5 10s.5 4 3 4 2-2.5 3.5-2.5M13.5 17s.5 4 3 4 2-2.5 3.5-2.5" />
              <path v-else stroke-linecap="round" stroke-linejoin="round" d="M9 3H5.25A2.25 2.25 0 003 5.25v13.5A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V15M9 3v6h6M9 3l6 6M15 3h6v6" />
            </svg>
          </div>
          <Badge :variant="vital.status === 'alert' ? 'danger' : vital.status === 'normal' ? 'success' : 'neutral'">
            {{ vital.status === 'alert' ? 'Fuera de rango' : vital.status === 'normal' ? 'Conectado' : 'Sin datos' }}
          </Badge>
        </div>
        <p class="text-xs font-medium text-[#5C7678] mb-1">{{ vital.label }}</p>
        <div class="flex items-baseline gap-1.5">
          <span class="nums text-3xl font-bold text-[#1F3B3D]">{{ vital.value }}</span>
          <span class="text-sm font-medium text-[#5C7678]">{{ vital.unit }}</span>
        </div>
        <p class="text-xs text-[#5C7678] mt-1.5">{{ vital.trend }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <!-- Gráfica de signos vitales -->
      <Card class="xl:col-span-2 !bg-[#FFFFFF] !border-[#DFE9E7]">
        <template #header>
          <div>
            <h3 class="font-semibold text-[#1F3B3D]">Signos vitales</h3>
            <p class="text-xs text-[#5C7678] mt-0.5">Frecuencia cardíaca — últimas lecturas registradas</p>
          </div>
          <div class="flex items-center gap-1.5 text-xs">
            <span class="h-2 w-2 rounded-full bg-[#2D6E73]"></span>
            <span class="text-[#5C7678]">Datos en tiempo real</span>
          </div>
        </template>

        <div v-if="chartData.length === 0" class="h-44 flex items-center justify-center text-xs text-[#5C7678]">
          Aún no hay lecturas de frecuencia cardíaca registradas.
        </div>

        <template v-else>
          <svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" class="w-full h-44" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2D6E73" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#2D6E73" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path v-if="areaPath" :d="areaPath" fill="url(#chartFill)" />
            <path v-if="linePath" :d="linePath" fill="none" stroke="#2D6E73" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            <circle
              v-for="(c, i) in chartCircles"
              :key="i"
              :cx="c.cx"
              :cy="c.cy"
              r="3"
              fill="#FFFFFF"
              stroke="#1B494D"
              stroke-width="2"
            />
          </svg>
          <div class="flex justify-between text-[11px] text-[#5C7678] mt-2 px-1">
            <span v-for="(item, idx) in chartData" :key="idx">{{ item.hora || '--:--' }}</span>
          </div>
        </template>
      </Card>

      <!-- Próximos medicamentos -->
      <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
        <template #header>
          <h3 class="font-semibold text-[#1F3B3D]">Próximos medicamentos</h3>
          <RouterLink to="/medicamentos" class="text-xs font-medium text-[#2D6E73] hover:text-[#1B494D]">Ver todo</RouterLink>
        </template>
        <div v-if="medicamentos.length === 0" class="py-6 text-center text-xs text-[#5C7678]">
          Sin medicamentos registrados.
        </div>
        <ul v-else class="space-y-3">
          <li v-for="(m, i) in medicamentos" :key="i" class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-lg bg-[#E9F2F1] flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2D6E73]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="8" width="8" height="8" rx="4" transform="rotate(-45 7 12)" />
                <path d="M13.5 14.5l5-5a3.2 3.2 0 00-4.5-4.5l-5 5" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-[#1F3B3D] truncate">{{ m.nombre }}</p>
              <p class="text-xs text-[#5C7678] truncate">{{ m.usuario }}</p>
            </div>
            <span class="nums text-xs font-semibold text-[#5C7678] flex-shrink-0">{{ m.hora }}</span>
          </li>
        </ul>
      </Card>

      <!-- Próximos eventos -->
      <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
        <template #header>
          <h3 class="font-semibold text-[#1F3B3D]">Próximos eventos</h3>
          <RouterLink to="/eventos" class="text-xs font-medium text-[#2D6E73] hover:text-[#1B494D]">Ver todo</RouterLink>
        </template>
        <div v-if="eventos.length === 0" class="py-6 text-center text-xs text-[#5C7678]">
          Sin eventos programados.
        </div>
        <ul v-else class="space-y-3">
          <li v-for="(e, i) in eventos" :key="i" class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-lg bg-[#E6F5EC] flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#3FA672]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
                <line x1="3.5" y1="9.25" x2="20.5" y2="9.25" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-[#1F3B3D] truncate">{{ e.titulo }}</p>
              <p class="text-xs text-[#5C7678] truncate">{{ e.usuario }}</p>
            </div>
            <span class="nums text-xs font-semibold text-[#5C7678] flex-shrink-0">{{ e.fecha }}</span>
          </li>
        </ul>
      </Card>

      <!-- Últimas notificaciones -->
      <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
        <template #header>
          <h3 class="font-semibold text-[#1F3B3D]">Últimas notificaciones</h3>
          <RouterLink to="/notificaciones" class="text-xs font-medium text-[#2D6E73] hover:text-[#1B494D]">Ver todo</RouterLink>
        </template>
        <div v-if="notificaciones.length === 0" class="py-6 text-center text-xs text-[#5C7678]">
          Sin notificaciones recientes.
        </div>
        <ul v-else class="space-y-3">
          <li v-for="(n, i) in notificaciones" :key="i" class="flex items-start gap-2.5">
            <span
              class="mt-1.5 h-2 w-2 rounded-full flex-shrink-0"
              :class="{
                'bg-[#D64545]': n.tono === 'danger',
                'bg-[#3FA672]': n.tono === 'success',
                'bg-[#F2A33A]': n.tono === 'warning'
              }"
            />
            <div class="min-w-0">
              <p class="text-sm text-[#1F3B3D] leading-snug">{{ n.texto }}</p>
              <p class="text-xs text-[#5C7678] mt-0.5">{{ n.usuario }}</p>
            </div>
          </li>
        </ul>
      </Card>
    </div>
  </div>
</template>