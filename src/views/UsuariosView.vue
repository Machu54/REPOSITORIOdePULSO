<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import api from '@/services/api'
import PageHeader from '@/components/common/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/common/Badge.vue'
import Button from '@/components/ui/Button.vue'

const pacientes = ref([])
const pacienteSeleccionado = ref(null)
const cargando = ref(false)
const guardando = ref(false)
const modoFormulario = ref(false)
const editandoId = ref(null)
const mensajeExito = ref('')
const mensajeError = ref('')
const erroresCampos = reactive({})
let intervaloSyncPaciente = null

const form = reactive({
  nombre: '',
  edad: '',
  fecha_nacimiento: '',
  sexo: '',
  telefono: '',
  domicilio: '',
  tipo_sangre: '',
  peso: '',
  estatura: '',
  alergias: '',
  padecimientos: '',
  medico_cabecera: '',
  seguro_medico: '',
  contacto_emergencia_nombre: '',
  contacto_emergencia_parentesco: '',
  contacto_emergencia_telefono: '',
  notas: ''
})

const camposObligatorios = [
  { key: 'nombre', label: 'Nombre completo del paciente' },
  { key: 'sexo', label: 'Sexo' },
  { key: 'edad', label: 'Edad' },
  { key: 'domicilio', label: 'Domicilio completo' },
  { key: 'tipo_sangre', label: 'Tipo de sangre' },
  { key: 'alergias', label: 'Alergias conocidas' },
  { key: 'padecimientos', label: 'Padecimientos crónicos' },
  { key: 'contacto_emergencia_nombre', label: 'Nombre del contacto de emergencia' },
  { key: 'contacto_emergencia_parentesco', label: 'Parentesco del contacto' },
  { key: 'contacto_emergencia_telefono', label: 'Teléfono WhatsApp de emergencia' }
]

const formularioCompleto = computed(() => {
  return camposObligatorios.every((c) => {
    const val = form[c.key]
    return val !== null && val !== undefined && String(val).trim() !== ''
  })
})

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

const limpiarErrores = () => {
  Object.keys(erroresCampos).forEach((k) => delete erroresCampos[k])
}

const limpiarFormulario = () => {
  editandoId.value = null
  limpiarErrores()
  Object.assign(form, {
    nombre: '',
    edad: '',
    fecha_nacimiento: '',
    sexo: '',
    telefono: '',
    domicilio: '',
    tipo_sangre: '',
    peso: '',
    estatura: '',
    alergias: '',
    padecimientos: '',
    medico_cabecera: '',
    seguro_medico: '',
    contacto_emergencia_nombre: '',
    contacto_emergencia_parentesco: '',
    contacto_emergencia_telefono: '',
    notas: ''
  })
}

const validarFormulario = () => {
  limpiarErrores()
  const faltantes = []

  for (const campo of camposObligatorios) {
    const valor = form[campo.key]
    if (valor === null || valor === undefined || String(valor).trim() === '') {
      erroresCampos[campo.key] = `Este campo es obligatorio.`
      faltantes.push(campo.label)
    }
  }

  if (form.edad && (Number(form.edad) < 1 || Number(form.edad) > 120)) {
    erroresCampos.edad = 'Ingresa una edad válida (1 a 120 años).'
    faltantes.push('Edad válida')
  }

  if (
    form.contacto_emergencia_telefono &&
    String(form.contacto_emergencia_telefono).replace(/\D/g, '').length < 10
  ) {
    erroresCampos.contacto_emergencia_telefono = 'Ingresa un teléfono válido de al menos 10 dígitos.'
    faltantes.push('Teléfono de emergencia de 10 dígitos')
  }

  if (faltantes.length > 0) {
    mensajeError.value = `No se puede guardar. Completa los siguientes campos obligatorios: ${faltantes.join(', ')}.`
    return false
  }

  return true
}

const cargarPacientes = async () => {
  cargando.value = true
  const email = obtenerEmailCuidador()
  try {
    const res = await api.get('/pacientes', {
      headers: { 'x-user-email': email, 'Cache-Control': 'no-cache' }
    })
    const lista = res.data?.data || res.data || []
    pacientes.value = Array.isArray(lista) ? lista : []

    if (pacientes.value.length > 0) {
      if (pacienteSeleccionado.value) {
        const actualizado = pacientes.value.find(
          (p) => (p.id || p._id) === (pacienteSeleccionado.value.id || pacienteSeleccionado.value._id)
        )
        pacienteSeleccionado.value = actualizado || pacientes.value[0]
      } else {
        pacienteSeleccionado.value = pacientes.value[0]
      }
      modoFormulario.value = false
    } else {
      pacienteSeleccionado.value = null
      limpiarFormulario()
      modoFormulario.value = true
    }
  } catch (_) {
    mensajeError.value = 'No se pudo cargar la información de los pacientes.'
  } finally {
    cargando.value = false
  }
}

const sincronizarPacienteSilencioso = async () => {
  if (modoFormulario.value || guardando.value) return
  const email = obtenerEmailCuidador()
  try {
    const res = await api.get('/pacientes', {
      headers: { 'x-user-email': email, 'Cache-Control': 'no-cache' }
    })
    const lista = res.data?.data || res.data || []
    if (!Array.isArray(lista) || lista.length === 0) return

    pacientes.value = lista
    if (pacienteSeleccionado.value) {
      const idActual = pacienteSeleccionado.value.id || pacienteSeleccionado.value._id
      const actualizado = lista.find((p) => (p.id || p._id) === idActual) || lista[0]
      if (JSON.stringify(pacienteSeleccionado.value) !== JSON.stringify(actualizado)) {
        pacienteSeleccionado.value = actualizado
      }
    } else {
      pacienteSeleccionado.value = lista[0]
    }
  } catch (_) {}
}

const abrirNuevoPaciente = () => {
  mensajeExito.value = ''
  mensajeError.value = ''
  limpiarFormulario()
  modoFormulario.value = true
}

const abrirEditarPaciente = (paciente) => {
  mensajeExito.value = ''
  mensajeError.value = ''
  limpiarErrores()
  editandoId.value = paciente.id || paciente._id
  Object.assign(form, {
    nombre: paciente.nombre || '',
    edad: paciente.edad || '',
    fecha_nacimiento: paciente.fecha_nacimiento || '',
    sexo: paciente.sexo || '',
    telefono: paciente.telefono || '',
    domicilio: paciente.domicilio || '',
    tipo_sangre: paciente.tipo_sangre || '',
    peso: paciente.peso || '',
    estatura: paciente.estatura || '',
    alergias: paciente.alergias || '',
    padecimientos: paciente.padecimientos || '',
    medico_cabecera: paciente.medico_cabecera || '',
    seguro_medico: paciente.seguro_medico || '',
    contacto_emergencia_nombre: paciente.contacto_emergencia_nombre || '',
    contacto_emergencia_parentesco: paciente.contacto_emergencia_parentesco || '',
    contacto_emergencia_telefono: paciente.contacto_emergencia_telefono || '',
    notas: paciente.notas || ''
  })
  modoFormulario.value = true
}

const guardarPaciente = async () => {
  mensajeError.value = ''
  mensajeExito.value = ''

  if (!validarFormulario()) {
    return
  }

  guardando.value = true
  const email = obtenerEmailCuidador()
  const headers = { 'x-user-email': email }

  const payload = {
    ...form,
    nombre: form.nombre.trim(),
    edad: Number(form.edad),
    domicilio: form.domicilio.trim(),
    alergias: form.alergias.trim(),
    padecimientos: form.padecimientos.trim(),
    contacto_emergencia_nombre: form.contacto_emergencia_nombre.trim(),
    contacto_emergencia_parentesco: form.contacto_emergencia_parentesco.trim(),
    contacto_emergencia_telefono: form.contacto_emergencia_telefono.trim()
  }

  try {
    if (editandoId.value) {
      const res = await api.put(`/pacientes/${editandoId.value}`, payload, { headers })
      mensajeExito.value = 'Perfil del paciente actualizado correctamente.'
      await cargarPacientes()
      if (res.data?.paciente) {
        pacienteSeleccionado.value = res.data.paciente
      }
    } else {
      const res = await api.post('/pacientes', payload, { headers })
      mensajeExito.value = 'Perfil del paciente creado y sincronizado con la app móvil.'
      await cargarPacientes()
      if (res.data?.paciente) {
        pacienteSeleccionado.value = res.data.paciente
      }
    }
    modoFormulario.value = false
  } catch (err) {
    mensajeError.value =
      err.response?.data?.mensaje || 'Ocurrió un error al guardar el perfil del paciente.'
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  cargarPacientes()
  intervaloSyncPaciente = setInterval(sincronizarPacienteSilencioso, 4000)
  window.addEventListener('focus', sincronizarPacienteSilencioso)
})

onUnmounted(() => {
  if (intervaloSyncPaciente) clearInterval(intervaloSyncPaciente)
  window.removeEventListener('focus', sincronizarPacienteSilencioso)
})
</script>

<template>
  <div>
    <PageHeader
      title="Perfil del Paciente"
      subtitle="Administra el expediente completo del adulto mayor (no requiere cuenta ni contraseña)"
    >
      <template #actions>
       
        <Button
          variant="primary"
          size="md"
          @click="abrirNuevoPaciente"
          class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
        >
          + Nuevo paciente
        </Button>
      </template>
    </PageHeader>

    <!-- Alertas -->
    <div
      v-if="mensajeExito"
      class="mb-5 p-4 rounded-xl bg-[#E6F5EC] border border-[#3FA672]/30 text-[#1F3B3D] text-sm font-medium"
    >
      {{ mensajeExito }}
    </div>
    <div
      v-if="mensajeError"
      class="mb-5 p-4 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-[#D64545] text-sm font-medium"
    >
      {{ mensajeError }}
    </div>

    <!-- Selector si el cuidador/doctor tiene más de un paciente -->
    <div
      v-if="pacientes.length > 1 && !modoFormulario"
      class="mb-5 flex flex-wrap items-center gap-2"
    >
      <span class="text-xs font-semibold text-[#5C7678] mr-1">Pacientes registrados:</span>
      <button
        v-for="p in pacientes"
        :key="p.id || p._id"
        type="button"
        @click="pacienteSeleccionado = p"
        class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
        :class="
          (pacienteSeleccionado?.id || pacienteSeleccionado?._id) === (p.id || p._id)
            ? 'bg-[#2D6E73] text-white border-[#2D6E73]'
            : 'bg-[#FFFFFF] text-[#1F3B3D] border-[#DFE9E7] hover:bg-[#E9F2F1]'
        "
      >
        {{ p.nombre }}
      </button>
    </div>

    <!-- ===================================================== -->
    <!-- VISTA 1: FORMULARIO COMPLETO (CREAR O EDITAR)         -->
    <!-- ===================================================== -->
    <Card v-if="modoFormulario" class="!bg-[#FFFFFF] !border-[#DFE9E7]">
      <template #header>
        <div>
          <h3 class="text-lg font-bold text-[#1F3B3D]">
            {{ editandoId ? 'Editar información del paciente' : 'Registrar nuevo perfil de paciente' }}
          </h3>
          <p class="text-xs text-[#5C7678] mt-0.5">
            Los campos marcados con <span class="text-[#D64545] font-bold">*</span> son obligatorios para activar el monitoreo y las alertas de emergencia.
          </p>
        </div>
        <Button
          v-if="pacientes.length > 0"
          variant="outline"
          size="sm"
          @click="modoFormulario = false"
          class="!border-[#DFE9E7] !text-[#1F3B3D] hover:!bg-[#E9F2F1]"
        >
          Cancelar
        </Button>
      </template>

      <form @submit.prevent="guardarPaciente" novalidate class="space-y-6">
        <!-- Sección A: Datos Personales -->
        <div>
          <h4 class="text-sm font-bold text-[#2D6E73] uppercase tracking-wide mb-3 border-b border-[#DFE9E7] pb-1.5">
            1. Datos personales del adulto mayor
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div class="md:col-span-2">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Nombre completo <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.nombre"
                type="text"
                placeholder="Ej. Don Roberto Machuca Ochoa"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.nombre ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.nombre" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.nombre }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Sexo <span class="text-[#D64545]">*</span>
              </label>
              <select
                v-model="form.sexo"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="[
                  erroresCampos.sexo ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]',
                  form.sexo === '' ? 'text-[#5C7678]' : 'text-[#1F3B3D]'
                ]"
              >
                <option value="" disabled>Selecciona el sexo...</option>
                <option value="Femenino" class="text-[#1F3B3D]">Femenino</option>
                <option value="Masculino" class="text-[#1F3B3D]">Masculino</option>
                <option value="Otro" class="text-[#1F3B3D]">Otro</option>
              </select>
              <p v-if="erroresCampos.sexo" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.sexo }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Fecha de nacimiento</label>
              <input
                v-model="form.fecha_nacimiento"
                type="date"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Edad (años) <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.edad"
                type="number"
                min="1"
                max="120"
                placeholder="Ej. 78"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.edad ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.edad" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.edad }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Teléfono del paciente (opcional)</label>
              <input
                v-model="form.telefono"
                type="tel"
                placeholder="Ej. 3312345678"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div class="md:col-span-2 lg:col-span-3">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Domicilio completo <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.domicilio"
                type="text"
                placeholder="Calle, número, colonia, municipio y referencias para ambulancia/emergencias"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.domicilio ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.domicilio" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.domicilio }}</p>
            </div>
          </div>
        </div>

        <!-- Sección B: Información Clínica -->
        <div>
          <h4 class="text-sm font-bold text-[#2D6E73] uppercase tracking-wide mb-3 border-b border-[#DFE9E7] pb-1.5">
            2. Información médica y biométrica
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Tipo de sangre <span class="text-[#D64545]">*</span>
              </label>
              <select
                v-model="form.tipo_sangre"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="[
                  erroresCampos.tipo_sangre ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]',
                  form.tipo_sangre === '' ? 'text-[#5C7678]' : 'text-[#1F3B3D]'
                ]"
              >
                <option value="" disabled>Selecciona tipo de sangre...</option>
                <option value="O+" class="text-[#1F3B3D]">O+</option>
                <option value="O-" class="text-[#1F3B3D]">O-</option>
                <option value="A+" class="text-[#1F3B3D]">A+</option>
                <option value="A-" class="text-[#1F3B3D]">A-</option>
                <option value="B+" class="text-[#1F3B3D]">B+</option>
                <option value="B-" class="text-[#1F3B3D]">B-</option>
                <option value="AB+" class="text-[#1F3B3D]">AB+</option>
                <option value="AB-" class="text-[#1F3B3D]">AB-</option>
                <option value="No especificado" class="text-[#1F3B3D]">No especificado</option>
              </select>
              <p v-if="erroresCampos.tipo_sangre" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.tipo_sangre }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Peso aproximado (kg)</label>
              <input
                v-model="form.peso"
                type="text"
                placeholder="Ej. 68 kg"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Estatura (cm)</label>
              <input
                v-model="form.estatura"
                type="text"
                placeholder="Ej. 165 cm"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div class="md:col-span-3">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Alergias conocidas <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.alergias"
                type="text"
                placeholder="Ej. Penicilina, sulfas, mariscos (escribe 'Ninguna' si no tiene)"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.alergias ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.alergias" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.alergias }}</p>
            </div>

            <div class="md:col-span-3">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Padecimientos crónicos / Diagnósticos <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.padecimientos"
                type="text"
                placeholder="Ej. Hipertensión arterial, Diabetes tipo 2 (escribe 'Ninguno' si no padece)"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.padecimientos ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.padecimientos" class="text-xs text-[#D64545] mt-1">{{ erroresCampos.padecimientos }}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Médico de cabecera</label>
              <input
                v-model="form.medico_cabecera"
                type="text"
                placeholder="Ej. Dr. Carlos Silva (Cardiólogo)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>

            <div class="md:col-span-2">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Institución médica / Número de póliza o NSS</label>
              <input
                v-model="form.seguro_medico"
                type="text"
                placeholder="Ej. IMSS Clínica 46 / Seguro Gastos Médicos #12345"
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>
          </div>
        </div>

        <!-- Sección C: Contacto de Emergencia y Notas -->
        <div>
          <h4 class="text-sm font-bold text-[#2D6E73] uppercase tracking-wide mb-3 border-b border-[#DFE9E7] pb-1.5">
            3. Contacto de emergencia principal e indicaciones
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Nombre del contacto <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.contacto_emergencia_nombre"
                type="text"
                placeholder="Ej. María González"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.contacto_emergencia_nombre ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.contacto_emergencia_nombre" class="text-xs text-[#D64545] mt-1">
                {{ erroresCampos.contacto_emergencia_nombre }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Parentesco <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.contacto_emergencia_parentesco"
                type="text"
                placeholder="Ej. Hija / Esposo / Cuidador"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.contacto_emergencia_parentesco ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.contacto_emergencia_parentesco" class="text-xs text-[#D64545] mt-1">
                {{ erroresCampos.contacto_emergencia_parentesco }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">
                Teléfono WhatsApp de emergencia <span class="text-[#D64545]">*</span>
              </label>
              <input
                v-model="form.contacto_emergencia_telefono"
                type="tel"
                placeholder="Ej. 3398765432"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
                :class="erroresCampos.contacto_emergencia_telefono ? 'border-[#D64545] bg-[#FDECEC]/40' : 'border-[#DFE9E7]'"
              />
              <p v-if="erroresCampos.contacto_emergencia_telefono" class="text-xs text-[#D64545] mt-1">
                {{ erroresCampos.contacto_emergencia_telefono }}
              </p>
            </div>

            <div class="md:col-span-3">
              <label class="block text-xs font-semibold text-[#1F3B3D] mb-1">Notas e indicaciones especiales de cuidado</label>
              <textarea
                v-model="form.notas"
                rows="3"
                placeholder="Ej. Requiere bastón para caminar, tomar medicamentos siempre después de alimentos..."
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#DFE9E7] text-sm text-[#1F3B3D] focus:outline-none focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73]"
              />
            </div>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#DFE9E7]">
          <p class="text-xs text-[#5C7678]">
            <span v-if="!formularioCompleto" class="text-[#F2A33A] font-medium">
              Completa todos los campos marcados con (*) para habilitar el guardado.
            </span>
            <span v-else class="text-[#3FA672] font-medium">
              Todos los datos obligatorios están listos.
            </span>
          </p>

          <div class="flex justify-end gap-3">
            <Button
              v-if="pacientes.length > 0"
              type="button"
              variant="outline"
              size="md"
              @click="modoFormulario = false"
              class="!border-[#DFE9E7] !text-[#1F3B3D] hover:!bg-[#E9F2F1]"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              :disabled="guardando || !formularioCompleto"
              class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
              :class="!formularioCompleto ? 'opacity-50 cursor-not-allowed' : ''"
            >
              {{ guardando ? 'Guardando perfil...' : editandoId ? 'Guardar cambios' : 'Guardar perfil del paciente' }}
            </Button>
          </div>
        </div>
      </form>
    </Card>

    <!-- ===================================================== -->
    <!-- VISTA 2: PERFIL VISUAL DEL PACIENTE GUARDADO          -->
    <!-- ===================================================== -->
    <div v-else-if="pacienteSeleccionado" class="space-y-6">
      <div class="bg-[#FFFFFF] rounded-2xl border border-[#DFE9E7] shadow-soft p-6">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <img
              :src="pacienteSeleccionado.foto"
              :alt="pacienteSeleccionado.nombre"
              class="h-20 w-20 rounded-2xl object-cover border-2 border-[#E9F2F1] shadow-sm"
            />
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-2xl font-bold text-[#1F3B3D]">{{ pacienteSeleccionado.nombre }}</h2>
                <Badge variant="success">Perfil activo</Badge>
                <Badge v-if="pacienteSeleccionado.tipo_sangre" variant="danger">
                  Sangre {{ pacienteSeleccionado.tipo_sangre }}
                </Badge>
              </div>
              <p class="text-sm text-[#5C7678] mt-1">
                {{ pacienteSeleccionado.sexo }} • {{ pacienteSeleccionado.edad }} años
                <span v-if="pacienteSeleccionado.fecha_nacimiento"> (Nac: {{ pacienteSeleccionado.fecha_nacimiento }})</span>
              </p>
              <p v-if="pacienteSeleccionado.domicilio" class="flex items-center gap-1.5 text-xs text-[#5C7678] mt-1">
                <svg class="w-4 h-4 text-[#2D6E73] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <span>{{ pacienteSeleccionado.domicilio }}</span>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="md"
              @click="abrirEditarPaciente(pacienteSeleccionado)"
              class="!bg-[#2D6E73] hover:!bg-[#1B494D] !text-white !border-transparent"
            >
              Editar información
            </Button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
          <template #header>
            <h3 class="font-bold text-[#1F3B3D]">Datos Generales</h3>
          </template>
          <dl class="space-y-3 text-sm">
            <div class="flex justify-between border-b border-[#DFE9E7] pb-2">
              <dt class="text-[#5C7678]">Teléfono personal</dt>
              <dd class="font-semibold text-[#1F3B3D]">{{ pacienteSeleccionado.telefono || 'No registrado' }}</dd>
            </div>
            <div class="flex justify-between border-b border-[#DFE9E7] pb-2">
              <dt class="text-[#5C7678]">Tipo de sangre</dt>
              <dd class="font-semibold text-[#D64545]">{{ pacienteSeleccionado.tipo_sangre }}</dd>
            </div>
            <div class="flex justify-between border-b border-[#DFE9E7] pb-2">
              <dt class="text-[#5C7678]">Peso</dt>
              <dd class="font-semibold text-[#1F3B3D]">{{ pacienteSeleccionado.peso || '--' }}</dd>
            </div>
            <div class="flex justify-between border-b border-[#DFE9E7] pb-2">
              <dt class="text-[#5C7678]">Estatura</dt>
              <dd class="font-semibold text-[#1F3B3D]">{{ pacienteSeleccionado.estatura || '--' }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-[#5C7678]">Seguro / NSS</dt>
              <dd class="font-semibold text-[#1F3B3D] text-right">{{ pacienteSeleccionado.seguro_medico || 'No registrado' }}</dd>
            </div>
          </dl>
        </Card>

        <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
          <template #header>
            <h3 class="font-bold text-[#1F3B3D]">Condición Médica</h3>
          </template>
          <div class="space-y-4 text-sm">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#D64545] mb-1">Alergias</p>
              <p class="p-2.5 rounded-xl bg-[#FDECEC] text-[#D64545] font-medium">
                {{ pacienteSeleccionado.alergias }}
              </p>
            </div>

            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#2D6E73] mb-1">Padecimientos</p>
              <p class="p-2.5 rounded-xl bg-[#E9F2F1] text-[#1F3B3D] font-medium">
                {{ pacienteSeleccionado.padecimientos }}
              </p>
            </div>

            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#5C7678] mb-1">Médico de cabecera</p>
              <p class="font-semibold text-[#1F3B3D]">
                {{ pacienteSeleccionado.medico_cabecera || 'No asignado' }}
              </p>
            </div>
          </div>
        </Card>

        <Card class="!bg-[#FFFFFF] !border-[#DFE9E7]">
          <template #header>
            <h3 class="font-bold text-[#1F3B3D]">Emergencia y Cuidados</h3>
          </template>
          <div class="space-y-4 text-sm">
            <div class="p-3.5 rounded-xl bg-[#FFF4E0] border border-[#F2A33A]/30">
              <p class="text-xs font-bold uppercase text-[#1F3B3D] mb-1">Contacto Principal SOS</p>
              <p class="font-bold text-[#1F3B3D] text-base">
                {{ pacienteSeleccionado.contacto_emergencia_nombre }}
              </p>
              <p class="text-xs text-[#5C7678]">
                Parentesco: {{ pacienteSeleccionado.contacto_emergencia_parentesco }}
              </p>
              <p class="flex items-center gap-1.5 text-sm font-bold text-[#2D6E73] mt-1.5">
                <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <span>{{ pacienteSeleccionado.contacto_emergencia_telefono }}</span>
              </p>
            </div>

            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#5C7678] mb-1">Indicaciones de cuidado</p>
              <p class="text-[#1F3B3D] leading-relaxed bg-[#F4F8F7] p-3 rounded-xl">
                {{ pacienteSeleccionado.notas || 'Sin notas adicionales.' }}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>