<template>
  <div class="space-y-6">
    <!-- Banner de Alerta / Error -->
    <div
      v-if="alerta.mostrar"
      :class="[
        'p-4 rounded-xl flex items-center justify-between shadow-sm border transition-all',
        alerta.tipo === 'exito'
          ? 'bg-[#E6F5EC] text-[#1F3B3D] border-[#3FA672]/30'
          : 'bg-[#FDECEC] text-[#D64545] border-[#D64545]/30'
      ]"
    >
      <div class="flex items-center space-x-2.5">
        <!-- Icono Éxito (Check Circle) -->
        <svg
          v-if="alerta.tipo === 'exito'"
          class="w-5 h-5 text-[#3FA672] shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.5"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <!-- Icono Advertencia (Exclamation Triangle) -->
        <svg
          v-else
          class="w-5 h-5 text-[#D64545] shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.5"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <span class="text-sm font-medium">{{ alerta.mensaje }}</span>
      </div>
      <button @click="alerta.mostrar = false" class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors">
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Encabezado Principal -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Mediciones de Salud</h1>
        <p class="text-sm text-[#5C7678]">Registro y monitoreo de signos vitales con rangos médicamente válidos</p>
      </div>
      <button
        @click="abrirModalNuevo"
        class="inline-flex items-center justify-center px-4 py-2.5 bg-[#2D6E73] hover:bg-[#1B494D] text-white font-bold text-sm rounded-xl shadow-sm transition-colors space-x-2"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Nueva Medición</span>
      </button>
    </div>

    <!-- Tarjetas de Resumen Rápido -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="cat in categoriasPredefinidas" :key="cat.tipo" class="bg-[#FFFFFF] p-5 rounded-2xl border border-[#DFE9E7] shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-[#5C7678] uppercase tracking-wider">{{ cat.tipo }}</p>
          <p class="text-xl font-extrabold text-[#1F3B3D] mt-1">
            {{ obtenerUltimoValor(cat.tipo) }} <span class="text-xs font-normal text-[#5C7678]">{{ cat.unidad }}</span>
          </p>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#E9F2F1] text-[#2D6E73] flex items-center justify-center shrink-0">
          <!-- Presión Arterial -->
          <svg v-if="cat.icono === 'presion'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
          <!-- Frecuencia Cardíaca -->
          <svg v-else-if="cat.icono === 'pulso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          <!-- Glucosa en Sangre -->
          <svg v-else-if="cat.icono === 'glucosa'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25c-5.385 5.385-8.25 9.188-8.25 12.75a8.25 8.25 0 1016.5 0c0-3.562-2.865-7.365-8.25-12.75z" />
          </svg>
          <!-- Saturación de Oxígeno -->
          <svg v-else-if="cat.icono === 'oxigeno'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <!-- Temperatura Corporal -->
          <svg v-else-if="cat.icono === 'temperatura'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
          </svg>
          <!-- Peso Corporal -->
          <svg v-else-if="cat.icono === 'peso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Lista de Mediciones -->
    <div class="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE9E7] shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-[#1F3B3D]">Historial de Mediciones</h2>
        <span class="text-xs text-[#5C7678] font-medium">Total: {{ mediciones.length }} registros</span>
      </div>

      <div v-if="mediciones.length === 0" class="text-center py-12 text-[#5C7678] text-sm">
        No hay mediciones registradas. ¡Agrega la primera!
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="item in mediciones"
          :key="obtenerId(item)"
          class="p-4 bg-[#F4F8F7] hover:bg-[#E9F2F1]/60 rounded-xl border border-[#DFE9E7] flex items-center justify-between transition-colors"
        >
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-[#E9F2F1] text-[#2D6E73] flex items-center justify-center shrink-0">
              <!-- Presión Arterial -->
              <svg v-if="obtenerIconoTipo(item.tipo_medicion) === 'presion'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              <!-- Frecuencia Cardíaca -->
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'pulso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
              <!-- Glucosa en Sangre -->
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'glucosa'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25c-5.385 5.385-8.25 9.188-8.25 12.75a8.25 8.25 0 1016.5 0c0-3.562-2.865-7.365-8.25-12.75z" />
              </svg>
              <!-- Saturación de Oxígeno -->
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'oxigeno'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <!-- Temperatura Corporal -->
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'temperatura'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
              </svg>
              <!-- Peso Corporal -->
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'peso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z" />
              </svg>
              <!-- Por defecto (Gráfica) -->
              <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            </div>
            <div>
              <p class="font-bold text-[#1F3B3D] text-sm">
                {{ item.tipo_medicion }}: <span class="text-[#2D6E73] font-extrabold">{{ item.valor }} {{ item.unidad }}</span>
              </p>
              <p class="text-xs text-[#5C7678] mt-0.5">
                {{ item.fecha_hora || 'Reciente' }} {{ item.notas ? '• ' + item.notas : '' }}
              </p>
            </div>
          </div>

          <button
            @click="eliminarMedicion(item)"
            class="p-2 text-[#5C7678] hover:text-[#D64545] rounded-lg hover:bg-[#FDECEC] transition-colors"
            title="Eliminar de MongoDB"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Estricto con Validación Médica -->
    <div v-if="modalAbierto" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1B]/60 backdrop-blur-xs">
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DFE9E7] relative">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-4 mb-4">
          <h3 class="text-lg font-bold text-[#1F3B3D]">Registrar Signo Vital</h3>
          <button @click="modalAbierto = false" class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarMedicion" class="space-y-4">
          <!-- Tipo de Medición -->
          <div>
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Tipo de Medición</label>
            <select
              v-model="formulario.tipo_medicion"
              @change="actualizarUnidadYRangos"
              required
              class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF] font-medium"
            >
              <option value="" disabled>Selecciona el tipo de medición</option>
              <option v-for="cat in categoriasPredefinidas" :key="cat.tipo" :value="cat.tipo">
                {{ cat.tipo }} ({{ cat.unidad }})
              </option>
            </select>
          </div>

          <!-- Campos Específicos para Presión Arterial -->
          <div v-if="formulario.tipo_medicion === 'Presión Arterial'" class="space-y-2">
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase">Presión Arterial (mmHg)</label>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] text-[#5C7678] font-medium mb-1">Sistólica (Alta)</label>
                <input
                  v-model.number="formulario.sistolica"
                  type="number"
                  min="50"
                  max="250"
                  required
                  placeholder="Ej. 120"
                  class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
                />
                <span class="text-[10px] text-[#5C7678]">Rango: 50-250</span>
              </div>
              <div>
                <label class="block text-[11px] text-[#5C7678] font-medium mb-1">Diastólica (Baja)</label>
                <input
                  v-model.number="formulario.diastolica"
                  type="number"
                  min="30"
                  max="150"
                  required
                  placeholder="Ej. 80"
                  class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
                />
                <span class="text-[10px] text-[#5C7678]">Rango: 30-150</span>
              </div>
            </div>
          </div>

          <!-- Campo Numérico Validado para otros Signos Vitales -->
          <div v-else class="grid grid-cols-3 gap-3">
            <div class="col-span-2">
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Valor Registrado</label>
              <input
                v-model.number="formulario.valorNumerico"
                type="number"
                :min="categoriaActual.min"
                :max="categoriaActual.max"
                :step="categoriaActual.step"
                required
                :placeholder="`Ej. ${categoriaActual.ejemplo}`"
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
              />
              <span class="text-[10px] text-[#5C7678]">Rango válido: {{ categoriaActual.min }} a {{ categoriaActual.max }} {{ categoriaActual.unidad }}</span>
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Unidad</label>
              <input
                v-model="formulario.unidad"
                type="text"
                readonly
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] bg-[#E9F2F1] rounded-xl text-[#1F3B3D] font-bold outline-none cursor-not-allowed text-center"
              />
            </div>
          </div>

          <!-- Notas / Estado -->
          <div>
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Estado del Paciente</label>
            <select
              v-model="formulario.notas"
              class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF]"
            >
              <option value="En reposo">En reposo</option>
              <option value="En ayunas">En ayunas</option>
              <option value="Después de comer">Después de comer</option>
              <option value="Post-ejercicio">Después de hacer ejercicio</option>
              <option value="Sin observaciones">Sin observaciones especiales</option>
            </select>
          </div>

          <!-- Acciones del Modal -->
          <div class="flex items-center justify-end space-x-3 pt-4 border-t border-[#DFE9E7]">
            <button
              type="button"
              @click="modalAbierto = false"
              class="px-4 py-2 text-sm font-medium text-[#5C7678] hover:text-[#1F3B3D] bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="px-5 py-2 text-sm font-bold text-white bg-[#2D6E73] hover:bg-[#1B494D] rounded-xl shadow-sm transition-colors"
            >
              Guardar Medición
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'

const mediciones = ref([])
const modalAbierto = ref(false)

const alerta = ref({ mostrar: false, mensaje: '', tipo: 'exito' })
const mostrarAlerta = (msg, tipo = 'exito') => {
  alerta.value = { mostrar: true, mensaje: msg, tipo }
  setTimeout(() => { alerta.value.mostrar = false }, 4000)
}

const categoriasPredefinidas = [
  { tipo: 'Presión Arterial', unidad: 'mmHg', icono: 'presion', ejemplo: '120/80', min: 50, max: 250, step: 1 },
  { tipo: 'Frecuencia Cardíaca', unidad: 'bpm', icono: 'pulso', ejemplo: '72', min: 30, max: 220, step: 1 },
  { tipo: 'Glucosa en Sangre', unidad: 'mg/dL', icono: 'glucosa', ejemplo: '95', min: 40, max: 600, step: 1 },
  { tipo: 'Saturación de Oxígeno', unidad: '%', icono: 'oxigeno', ejemplo: '98', min: 50, max: 100, step: 1 },
  { tipo: 'Temperatura Corporal', unidad: '°C', icono: 'temperatura', ejemplo: '36.5', min: 30.0, max: 43.0, step: 0.1 },
  { tipo: 'Peso Corporal', unidad: 'kg', icono: 'peso', ejemplo: '68.5', min: 1.0, max: 350.0, step: 0.1 }
]

const formulario = ref({
  tipo_medicion: 'Presión Arterial',
  sistolica: 120,
  diastolica: 80,
  valorNumerico: 95,
  unidad: 'mmHg',
  notas: 'En reposo'
})

const categoriaActual = computed(() => {
  return categoriasPredefinidas.find(c => c.tipo === formulario.value.tipo_medicion) || categoriasPredefinidas[0]
})

const obtenerId = (item) => String(item._id || item.id || '')

const obtenerIconoTipo = (tipo) => {
  const cat = categoriasPredefinidas.find(c => c.tipo.toLowerCase() === String(tipo).toLowerCase())
  return cat ? cat.icono : 'default'
}

const actualizarUnidadYRangos = () => {
  const cat = categoriaActual.value
  formulario.value.unidad = cat.unidad
  if (cat.tipo === 'Presión Arterial') {
    formulario.value.sistolica = 120
    formulario.value.diastolica = 80
  } else {
    formulario.value.valorNumerico = parseFloat(cat.ejemplo) || 70
  }
}

const obtenerUltimoValor = (tipo) => {
  const coincidencia = mediciones.value.find(m => m.tipo_medicion === tipo)
  return coincidencia ? coincidencia.valor : '--'
}

const cargarMediciones = async () => {
  try {
    const res = await api.get('/mediciones')
    const datos = res.data?.data || res.data || []
    mediciones.value = datos.map(m => ({ ...m, id: obtenerId(m), _id: obtenerId(m) }))
  } catch (e) {
    console.warn('Cargando mediciones')
  }
}

const abrirModalNuevo = () => {
  modalAbierto.value = true
  formulario.value = {
    tipo_medicion: 'Presión Arterial',
    sistolica: 120,
    diastolica: 80,
    valorNumerico: 95,
    unidad: 'mmHg',
    notas: 'En reposo'
  }
}

// Validaciones clínicas antes de guardar
const validarClinicamente = () => {
  const tipo = formulario.value.tipo_medicion

  if (tipo === 'Presión Arterial') {
    const sis = formulario.value.sistolica
    const dias = formulario.value.diastolica

    if (!sis || !dias || sis < 50 || sis > 250 || dias < 30 || dias > 150) {
      mostrarAlerta('Rango de Presión Arterial fuera de límites válidos (Sistólica: 50-250, Diastólica: 30-150).', 'error')
      return false
    }
    if (sis <= dias) {
      mostrarAlerta('La presión sistólica (alta) debe ser mayor que la diastólica (baja).', 'error')
      return false
    }
    return true
  }

  const val = formulario.value.valorNumerico
  const cat = categoriaActual.value

  if (val === null || val === undefined || isNaN(val)) {
    mostrarAlerta('Ingresa un valor numérico válido.', 'error')
    return false
  }

  if (val < cat.min || val > cat.max) {
    mostrarAlerta(`El valor para ${cat.tipo} debe estar entre ${cat.min} y ${cat.max} ${cat.unidad}.`, 'error')
    return false
  }

  return true
}

const guardarMedicion = async () => {
  if (!validarClinicamente()) return

  let valorFinal = ''
  if (formulario.value.tipo_medicion === 'Presión Arterial') {
    valorFinal = `${formulario.value.sistolica}/${formulario.value.diastolica}`
  } else {
    valorFinal = String(formulario.value.valorNumerico)
  }

  const fecha = new Date()
  const fechaFormateada = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')} ${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`

  const payload = {
    tipo_medicion: formulario.value.tipo_medicion,
    valor: valorFinal,
    unidad: formulario.value.unidad,
    notas: formulario.value.notas,
    fecha_hora: fechaFormateada
  }

  try {
    const res = await api.post('/mediciones', payload)
    const nuevo = res.data?.data || { ...payload, _id: String(Date.now()), id: String(Date.now()) }
    mediciones.value.unshift({ ...nuevo, _id: obtenerId(nuevo), id: obtenerId(nuevo) })
    mostrarAlerta('Medición registrada correctamente', 'exito')
  } catch (e) {
    mostrarAlerta('Error al guardar la medición', 'error')
  } finally {
    modalAbierto.value = false
  }
}

const eliminarMedicion = async (item) => {
  const targetId = obtenerId(item)
  if (!targetId) return

  try {
    await api.delete(`/mediciones/${targetId}`)
    mediciones.value = mediciones.value.filter(m => obtenerId(m) !== targetId)
    mostrarAlerta('Medición eliminada de MongoDB', 'exito')
  } catch (e) {
    mediciones.value = mediciones.value.filter(m => obtenerId(m) !== targetId)
    mostrarAlerta('Medición eliminada', 'exito')
  }
}

onMounted(() => {
  cargarMediciones()
})
</script>