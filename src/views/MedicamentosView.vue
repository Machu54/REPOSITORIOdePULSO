<template>
  <div class="space-y-6">
    <!-- Banner de Alerta / Notificación -->
    <div
      v-if="alerta.mostrar"
      role="alert"
      :class="[
        'p-4 rounded-xl flex items-center justify-between transition-all duration-300 shadow-sm border',
        alerta.tipo === 'exito'
          ? 'bg-[#E6F5EC] text-[#1F3B3D] border-[#3FA672]/30'
          : 'bg-[#FDECEC] text-[#D64545] border-[#D64545]/30'
      ]"
    >
      <div class="flex items-center space-x-2.5">
        <svg v-if="alerta.tipo === 'exito'" class="w-5 h-5 text-[#3FA672] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        <svg v-else class="w-5 h-5 text-[#D64545] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <span class="text-sm font-medium">{{ alerta.mensaje }}</span>
      </div>
      <button
        type="button"
        @click="alerta.mostrar = false"
        aria-label="Cerrar notificación"
        class="text-[#5C7678] hover:text-[#1F3B3D] p-1 rounded-lg transition-colors"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Encabezado de la Sección -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#1F3B3D]">Medicamentos</h1>
        <p class="text-sm text-[#5C7678]">
          Gestión y seguimiento de tratamiento
          <span v-if="soloLectura" class="ml-1.5 inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-[#E9F2F1] text-[#2D6E73]">
            Modo supervisión (Solo lectura)
          </span>
        </p>
      </div>
      <button
        v-if="!soloLectura"
        type="button"
        :disabled="cargandoMedicamentos || Boolean(errorMedicamentos)"
        @click="abrirModalNuevo"
        class="inline-flex items-center justify-center px-4 py-2.5 bg-[#2D6E73] hover:bg-[#1B494D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl shadow-sm transition-colors space-x-2"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Agregar Medicamento</span>
      </button>
    </div>

    <!-- Selector de Paciente (Solo Administrador / Cuidador) -->
    <div v-if="pacientes.length > 0" class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DFE9E7] shadow-sm flex flex-col sm:flex-row sm:items-center gap-3">
      <label for="selector-paciente" class="text-xs font-bold text-[#1F3B3D] uppercase tracking-wider shrink-0">
        Paciente supervisado:
      </label>
      <select
        id="selector-paciente"
        v-model="paciente"
        :disabled="guardando || modal.abierto || Boolean(tomaPendiente)"
        class="w-full sm:max-w-sm text-sm font-medium bg-[#F4F8F7] border border-[#DFE9E7] rounded-xl px-3.5 py-2 text-[#1F3B3D] focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none disabled:opacity-60"
      >
        <option value="">Mis medicamentos (Cuenta personal)</option>
        <option v-for="usuario in pacientes" :key="usuario.email" :value="usuario.email">
          {{ usuario.nombre || usuario.name || usuario.email }} ({{ usuario.email }})
        </option>
      </select>
    </div>

    <!-- Estados de Carga y Errores de Red -->
    <div v-if="errorPacientes" role="alert" class="p-3.5 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-sm text-[#D64545] font-medium">
      {{ errorPacientes }}
    </div>
    <div v-if="errorMedicamentos || errorTomas" role="alert" class="p-3.5 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-sm text-[#D64545] font-medium flex items-center justify-between">
      <span>{{ errorMedicamentos || errorTomas }}</span>
      <button type="button" @click="recargarTodo" class="text-xs font-bold underline hover:opacity-80">
        Reintentar
      </button>
    </div>
    <div v-else-if="cargandoMedicamentos" role="status" class="flex items-center space-x-2 text-sm text-[#5C7678] font-medium">
      <svg class="w-4 h-4 animate-spin text-[#2D6E73]" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
      </svg>
      <span>Cargando calendario y tratamientos…</span>
    </div>

    <!-- Métricas KPI -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div class="bg-[#FFFFFF] p-5 rounded-2xl border border-[#DFE9E7] shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-[#5C7678] uppercase tracking-wider">Total Día {{ diaSeleccionado }}</p>
          <p class="text-3xl font-extrabold text-[#1F3B3D] mt-1">{{ kpis.total }}</p>
        </div>
        <div class="w-12 h-12 bg-[#E9F2F1] text-[#2D6E73] rounded-xl flex items-center justify-center">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <div class="bg-[#FFFFFF] p-5 rounded-2xl border border-[#DFE9E7] shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-[#5C7678] uppercase tracking-wider">Completados</p>
          <p class="text-3xl font-extrabold text-[#3FA672] mt-1">{{ kpis.completados }}</p>
        </div>
        <div class="w-12 h-12 bg-[#E6F5EC] text-[#3FA672] rounded-xl flex items-center justify-center">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <div class="bg-[#FFFFFF] p-5 rounded-2xl border border-[#DFE9E7] shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-[#5C7678] uppercase tracking-wider">Pendientes</p>
          <p class="text-3xl font-extrabold text-[#F2A33A] mt-1">{{ kpis.pendientes }}</p>
        </div>
        <div class="w-12 h-12 bg-[#FFF4E0] text-[#F2A33A] rounded-xl flex items-center justify-center">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Layout Principal: Calendario e Historial -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Calendario Interactivo -->
      <div class="lg:col-span-2 bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE9E7] shadow-sm relative">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <h2 class="text-lg font-bold text-[#1F3B3D]">Calendario de Medicamentos</h2>
            <p class="text-xs text-[#5C7678] mt-0.5">
              {{ mesActualNombre }} {{ anioActual }} — Día Seleccionado:
              <span class="font-bold text-[#2D6E73]">Día {{ diaSeleccionado }}</span>
            </p>
          </div>

          <!-- Navegación de Mes y Año -->
          <div class="flex items-center space-x-2">
            <button
              type="button"
              @click="cambiarMes(-1)"
              class="p-1.5 bg-[#F4F8F7] hover:bg-[#E9F2F1] text-[#1F3B3D] rounded-lg transition-colors"
              aria-label="Mes anterior"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <select
              v-model.number="mesActualIndex"
              aria-label="Seleccionar mes"
              class="text-xs font-bold bg-[#F4F8F7] border border-[#DFE9E7] rounded-lg px-2 py-1 text-[#1F3B3D] outline-none"
            >
              <option v-for="(mes, idx) in nombresMeses" :key="idx" :value="idx">{{ mes }}</option>
            </select>
            <input
              type="number"
              v-model.number="anioActual"
              @change="normalizarAnio"
              aria-label="Seleccionar año"
              min="2020"
              max="2040"
              class="w-20 text-xs font-bold bg-[#F4F8F7] border border-[#DFE9E7] rounded-lg px-2 py-1 text-[#1F3B3D] outline-none text-center"
            />
            <button
              type="button"
              @click="cambiarMes(1)"
              class="p-1.5 bg-[#F4F8F7] hover:bg-[#E9F2F1] text-[#1F3B3D] rounded-lg transition-colors"
              aria-label="Mes siguiente"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Encabezados Días de la Semana -->
        <div class="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[#5C7678] mb-3">
          <div>Dom</div>
          <div>Lun</div>
          <div>Mar</div>
          <div>Mié</div>
          <div>Jue</div>
          <div>Vie</div>
          <div>Sáb</div>
        </div>

        <!-- Rejilla de Días -->
        <div class="grid grid-cols-7 gap-2">
          <div
            v-for="blank in primerDiaOffset"
            :key="'blank-' + blank"
            aria-hidden="true"
            class="h-16 sm:h-20 rounded-xl bg-[#F4F8F7]/60 border border-transparent"
          ></div>

          <div
            v-for="dia in diasDelMes"
            :key="dia"
            role="button"
            tabindex="0"
            :aria-pressed="diaSeleccionado === dia"
            :aria-label="`Día ${dia} de ${mesActualNombre}, ${obtenerMedicamentosParaDia(dia).length} tratamientos`"
            @keydown.enter.prevent="diaSeleccionado = dia"
            @keydown.space.prevent="diaSeleccionado = dia"
            @click="diaSeleccionado = dia"
            @mouseenter="diaHover = dia"
            @mouseleave="diaHover = null"
            @focus="diaHover = dia"
            @blur="diaHover = null"
            :class="[
              'h-16 sm:h-20 rounded-xl border p-2 flex flex-col justify-between cursor-pointer transition-all relative focus:outline-none focus:ring-2 focus:ring-[#2D6E73]',
              diaSeleccionado === dia
                ? 'bg-[#2D6E73] text-white border-[#2D6E73] shadow-md shadow-[#2D6E73]/25 ring-2 ring-[#4A9C9C]/40'
                : 'bg-[#FFFFFF] hover:bg-[#E9F2F1]/50 border-[#DFE9E7] text-[#1F3B3D]'
            ]"
          >
            <span class="text-xs sm:text-sm font-bold">{{ dia }}</span>

            <!-- Indicadores Visuales -->
            <div class="flex flex-wrap items-center justify-center gap-1 mt-auto">
              <template v-for="(med, idx) in obtenerMedicamentosParaDia(dia)" :key="obtenerId(med) || idx">
                <span
                  v-for="(hora, hIdx) in med.horas"
                  :key="`${idx}-${hIdx}`"
                  :class="[
                    'w-2 h-2 rounded-full inline-block',
                    estaTomaCompletada(dia, med, hora)
                      ? (diaSeleccionado === dia ? 'bg-[#E6F5EC]' : 'bg-[#3FA672]')
                      : (diaSeleccionado === dia ? 'bg-[#FFF4E0]' : 'bg-[#F2A33A]')
                  ]"
                ></span>
              </template>
            </div>

            <!-- Tooltip Hover / Focus de Agenda Día -->
            <div
              v-if="diaHover === dia && obtenerMedicamentosParaDia(dia).length > 0"
              class="absolute z-20 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 bg-[#1F3B3D] text-white text-xs rounded-xl p-3 shadow-xl border border-[#2D6E73] pointer-events-none"
            >
              <p class="font-bold border-b border-[#2D6E73] pb-1 mb-2 text-[#E9F2F1]">
                Agenda Día {{ dia }}
              </p>
              <div class="space-y-1.5">
                <template v-for="med in obtenerMedicamentosParaDia(dia)" :key="obtenerId(med)">
                  <div v-for="hora in med.horas" :key="hora" class="flex items-center justify-between gap-2 text-[#E6F5EC] font-medium">
                    <span class="flex items-center gap-1.5 truncate">
                      <svg class="w-3.5 h-3.5 text-[#3FA672] shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span class="truncate">{{ med.nombre }} {{ med.dosis }}</span>
                    </span>
                    <span class="text-[#DFE9E7] text-[10px] shrink-0">({{ hora }})</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel Derecho: Tratamientos Agendados e Historial del Día -->
      <div class="space-y-6">
        <!-- Lista de Tratamientos Agendados -->
        <div class="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE9E7] shadow-sm">
          <h2 class="text-lg font-bold text-[#1F3B3D] mb-4">Tratamientos Agendados</h2>

          <div v-if="!cargandoMedicamentos && medicamentos.length === 0" class="text-center py-8 text-[#5C7678] text-sm">
            No hay tratamientos registrados.
          </div>

          <div class="space-y-3">
            <div
              v-for="med in medicamentos"
              :key="obtenerId(med)"
              class="p-4 bg-[#F4F8F7] hover:bg-[#E9F2F1]/60 rounded-xl border border-[#DFE9E7] flex items-center justify-between transition-colors group"
            >
              <div class="pr-2">
                <p class="font-bold text-[#1F3B3D] text-sm">{{ med.nombre }} {{ med.dosis }}</p>
                <p class="text-xs text-[#5C7678] mt-0.5">
                  {{ med.unidad }} {{ med.instrucciones ? '• ' + med.instrucciones : '' }}
                </p>
                <p v-if="med.fecha_inicio || med.fecha_fin" class="text-[11px] text-[#2D6E73] font-semibold mt-0.5">
                  {{ med.fecha_inicio ? `Desde: ${med.fecha_inicio}` : '' }}
                  {{ med.fecha_inicio && med.fecha_fin ? ' • ' : '' }}
                  {{ med.fecha_fin ? `Hasta: ${med.fecha_fin}` : 'Sin fecha fin' }}
                </p>

                <div class="flex flex-wrap gap-1.5 mt-2">
                  <span
                    v-for="hora in med.horas"
                    :key="hora"
                    class="text-[11px] font-semibold bg-[#FFFFFF] text-[#1F3B3D] px-2 py-0.5 rounded-md border border-[#DFE9E7] shadow-2xs"
                  >
                    {{ hora }}
                  </span>
                </div>
              </div>

              <div v-if="!soloLectura" class="flex items-center space-x-1 opacity-90 group-hover:opacity-100">
                <button
                  type="button"
                  :disabled="eliminandoId === obtenerId(med) || guardando"
                  @click="abrirModalEditar(med)"
                  class="p-2 text-[#5C7678] hover:text-[#2D6E73] disabled:opacity-40 rounded-lg hover:bg-[#E9F2F1] transition-colors"
                  title="Editar Medicamento"
                  aria-label="Editar Medicamento"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button
                  type="button"
                  :disabled="eliminandoId === obtenerId(med) || guardando"
                  @click="eliminarMedicamento(med)"
                  class="p-2 text-[#5C7678] hover:text-[#D64545] disabled:opacity-40 rounded-lg hover:bg-[#FDECEC] transition-colors"
                  title="Eliminar Medicamento"
                  aria-label="Eliminar Medicamento"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Historial / Estado del Día Seleccionado -->
        <div class="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE9E7] shadow-sm">
          <h2 class="text-lg font-bold text-[#1F3B3D] mb-4">
            Historial del Día {{ diaSeleccionado }}
          </h2>

          <div v-if="obtenerMedicamentosParaDia(diaSeleccionado).length === 0" class="text-center py-6 text-[#5C7678] text-xs">
            Sin tomas programadas para este día.
          </div>

          <div class="space-y-3">
            <template v-for="med in obtenerMedicamentosParaDia(diaSeleccionado)" :key="obtenerId(med)">
              <div
                v-for="hora in med.horas"
                :key="hora"
                class="p-3 bg-[#F4F8F7] rounded-xl border border-[#DFE9E7] flex items-center justify-between"
              >
                <div>
                  <p class="font-semibold text-[#1F3B3D] text-xs">{{ med.nombre }} {{ med.dosis }}</p>
                  <p class="text-[11px] text-[#5C7678]">
                    Programado: <span class="font-medium text-[#1F3B3D]">{{ hora }}</span>
                  </p>
                </div>
                <button
                  type="button"
                  :disabled="soloLectura || !tomasCargadas || Boolean(tomaPendiente)"
                  @click="alternarEstadoToma(diaSeleccionado, med, hora)"
                  :class="[
                    'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 disabled:opacity-60 disabled:cursor-not-allowed',
                    estaTomaCompletada(diaSeleccionado, med, hora)
                      ? 'bg-[#E6F5EC] text-[#3FA672] hover:bg-[#3FA672]/20'
                      : 'bg-[#FFF4E0] text-[#F2A33A] hover:bg-[#F2A33A]/20'
                  ]"
                >
                  <template v-if="estaTomaCompletada(diaSeleccionado, med, hora)">
                    <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    <span>Tomado</span>
                  </template>
                  <template v-else>
                    <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Pendiente</span>
                  </template>
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para Agregar / Editar Medicamento -->
    <div
      v-if="modal.abierto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-medicamento-titulo"
      @keydown.esc="cerrarModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1B]/60 backdrop-blur-xs"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DFE9E7] relative max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-4 mb-4">
          <h3 id="modal-medicamento-titulo" class="text-lg font-bold text-[#1F3B3D]">
            {{ modal.esEdicion ? 'Editar Medicamento' : 'Nuevo Medicamento' }}
          </h3>
          <button
            type="button"
            :disabled="guardando"
            @click="cerrarModal"
            aria-label="Cerrar modal"
            class="text-[#5C7678] hover:text-[#1F3B3D] disabled:opacity-40 p-1 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="guardarMedicamento" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Nombre del fármaco</label>
            <input
              v-model="formulario.nombre"
              list="catalogo-medicamentos"
              type="text"
              required
              maxlength="120"
              placeholder="Ej. Losartán, Metformina, Paracetamol..."
              class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
            />
            <datalist id="catalogo-medicamentos">
              <option value="Losartán"></option>
              <option value="Metformina"></option>
              <option value="Paracetamol"></option>
              <option value="Omeprazol"></option>
              <option value="Captopril"></option>
              <option value="Atorvastatina"></option>
              <option value="Amlodipino"></option>
              <option value="Aspirina"></option>
            </datalist>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Dosis / Cantidad</label>
              <input
                v-model="formulario.dosis"
                type="text"
                required
                maxlength="40"
                placeholder="Ej. 500 o 1"
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Unidad</label>
              <select
                v-model="formulario.unidad"
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF]"
              >
                <option value="mg">mg</option>
                <option value="tableta(s)">tableta(s)</option>
                <option value="cápsula(s)">cápsula(s)</option>
                <option value="ml">ml</option>
                <option value="gotas">gotas</option>
                <option value="sobres">sobres</option>
                <option value="inyección">inyección</option>
              </select>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase">Hora de toma</label>
              <button
                type="button"
                @click="agregarHorarioFormulario"
                class="text-xs text-[#2D6E73] font-bold hover:underline"
              >
                + Agregar Horario
              </button>
            </div>

            <div class="space-y-2 max-h-32 overflow-y-auto pr-1">
              <div
                v-for="(horaObj, idx) in formulario.horasLista"
                :key="idx"
                class="flex items-center space-x-2"
              >
                <input
                  type="time"
                  v-model="horaObj.valor"
                  required
                  class="flex-1 px-3 py-1.5 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
                />
                <button
                  v-if="formulario.horasLista.length > 1"
                  type="button"
                  @click="removerHorarioFormulario(idx)"
                  aria-label="Eliminar horario"
                  class="text-[#D64545] hover:bg-[#FDECEC] p-1 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase">Días de la semana</label>
              <button
                type="button"
                @click="seleccionarTodosLosDias"
                class="text-xs text-[#2D6E73] font-bold hover:underline"
              >
                Todos los días
              </button>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                v-for="diaSem in diasSemanaOpciones"
                :key="diaSem.clave"
                @click="alternarDiaFormulario(diaSem.clave)"
                :class="[
                  'px-2.5 py-1.5 text-xs rounded-lg font-semibold border transition-colors',
                  formulario.dias.includes(diaSem.clave)
                    ? 'bg-[#2D6E73] text-white border-[#2D6E73]'
                    : 'bg-[#F4F8F7] text-[#5C7678] border-[#DFE9E7] hover:bg-[#E9F2F1] hover:text-[#1F3B3D]'
                ]"
              >
                {{ diaSem.etiqueta }}
              </button>
            </div>
          </div>

          <!-- Vigencia: Fecha de Inicio y Fecha de Fin -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Fecha de inicio</label>
              <input
                type="date"
                v-model="formulario.fechaInicio"
                :required="!modal.esEdicion || Boolean(formulario.fechaFin)"
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF]"
              />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-bold text-[#1F3B3D] uppercase">Fecha de fin</label>
                <button
                  v-if="formulario.fechaFin"
                  type="button"
                  @click="formulario.fechaFin = ''"
                  class="text-[11px] text-[#2D6E73] font-bold hover:underline"
                >
                  Continuo
                </button>
              </div>
              <input
                type="date"
                v-model="formulario.fechaFin"
                :min="formulario.fechaInicio || hoyISO"
                class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF]"
              />
            </div>
          </div>
          <p class="text-[11px] text-[#5C7678] -mt-2">
            {{ formulario.fechaFin ? `Activo desde ${formulario.fechaInicio || hoyISO} hasta el ${formulario.fechaFin} (ambos incluidos)` : `Tratamiento continuo desde ${formulario.fechaInicio || hoyISO}` }}
          </p>

          <div>
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Notas adicionales / Instrucciones</label>
            <input
              v-model="formulario.instrucciones"
              list="catalogo-instrucciones"
              type="text"
              maxlength="200"
              placeholder="Ej. Con alimentos, En ayunas..."
              class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none"
            />
            <datalist id="catalogo-instrucciones">
              <option value="Con alimentos"></option>
              <option value="En ayunas"></option>
              <option value="Antes de dormir"></option>
              <option value="Después de comer"></option>
              <option value="Con suficiente agua"></option>
            </datalist>
          </div>

          <p v-if="errorGuardado" role="alert" class="p-2.5 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-xs font-semibold text-[#D64545]">
            {{ errorGuardado }}
          </p>

          <div class="flex items-center justify-end space-x-3 pt-4 border-t border-[#DFE9E7]">
            <button
              type="button"
              :disabled="guardando"
              @click="cerrarModal"
              class="px-4 py-2 text-sm font-medium text-[#5C7678] hover:text-[#1F3B3D] disabled:opacity-40 bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="guardando"
              class="px-5 py-2 text-sm font-bold text-white bg-[#2D6E73] hover:bg-[#1B494D] disabled:opacity-60 disabled:cursor-not-allowed rounded-xl shadow-sm transition-colors"
            >
              {{ guardando ? 'Guardando...' : 'Guardar Medicamento' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const auth = useAuthStore()

// Estado principal y control multi-rol
const medicamentos = ref([])
const pacientes = ref([])
const paciente = ref('')
const soloLectura = computed(() => Boolean(paciente.value))

// Estados de red, concurrencia y errores (Caja Blanca / Negra)
const cargandoMedicamentos = ref(false)
const errorPacientes = ref('')
const errorMedicamentos = ref('')
const errorTomas = ref('')
const tomasCargadas = ref(true)
const tomaPendiente = ref('')
const guardando = ref(false)
const eliminandoId = ref('')
const errorGuardado = ref('')

// Estado de calendario
const diaSeleccionado = ref(new Date().getDate())
const diaHover = ref(null)

const nombresMeses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const anioActual = ref(new Date().getFullYear())
const mesActualIndex = ref(new Date().getMonth())
const mesActualNombre = computed(() => nombresMeses[mesActualIndex.value] || '')

const obtenerHoyISO = () => {
  const ahora = new Date()
  const y = ahora.getFullYear()
  const m = String(ahora.getMonth() + 1).padStart(2, '0')
  const d = String(ahora.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const hoyISO = computed(() => obtenerHoyISO())

const diasDelMes = computed(() => {
  const cantidad = new Date(anioActual.value, mesActualIndex.value + 1, 0).getDate()
  return Array.from({ length: cantidad }, (_, i) => i + 1)
})

const primerDiaOffset = computed(() => {
  return new Date(anioActual.value, mesActualIndex.value, 1).getDay()
})

const normalizarAnio = () => {
  if (!Number.isFinite(anioActual.value) || anioActual.value < 2020) anioActual.value = 2020
  if (anioActual.value > 2040) anioActual.value = 2040
  diaSeleccionado.value = Math.min(diaSeleccionado.value, diasDelMes.value.length)
}

const cambiarMes = (delta) => {
  const fecha = new Date(anioActual.value, mesActualIndex.value + delta, 1)
  anioActual.value = fecha.getFullYear()
  mesActualIndex.value = fecha.getMonth()
  diaSeleccionado.value = Math.min(diaSeleccionado.value, diasDelMes.value.length)
  diaHover.value = null
}

// Alertas con limpieza de temporizador
const alerta = ref({ mostrar: false, mensaje: '', tipo: 'exito' })
let alertaTimer = null
const mostrarAlerta = (msg, tipo = 'exito') => {
  if (alertaTimer) clearTimeout(alertaTimer)
  alerta.value = { mostrar: true, mensaje: msg, tipo }
  alertaTimer = setTimeout(() => { alerta.value.mostrar = false }, 4000)
}

const obtenerId = (item) => String(item?._id || item?.id || '')

const normalizarTextoComparacion = (texto) => {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
}

const obtenerEmailUsuarioActivo = () => {
  if (paciente.value) return String(paciente.value).trim().toLowerCase()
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

// Mapa unificado de tomas: `${fechaIso}__${medId}__${hora}` -> boolean
const tomasRegistradas = ref({})
const keyTomaPorFecha = (fechaIso, medId, hora) => `${fechaIso}__${medId}__${hora}`

const sincronizarMapaTomasDesdeBackend = (listaMeds) => {
  const nuevoMapa = { ...tomasRegistradas.value }
  const hoyStr = obtenerHoyISO()

  listaMeds.forEach((med) => {
    const medId = obtenerId(med)
    if (!medId) return

    const historial = med.tomas_historial && typeof med.tomas_historial === 'object'
      ? med.tomas_historial
      : {}

    Object.entries(historial).forEach(([fechaIso, horasArr]) => {
      if (Array.isArray(horasArr)) {
        horasArr.forEach((h) => {
          nuevoMapa[keyTomaPorFecha(fechaIso, medId, h)] = true
        })
      }
    })

    const horasTomadasHoy = Array.isArray(med.horas_tomadas_hoy) ? med.horas_tomadas_hoy : []
    horasTomadasHoy.forEach((h) => {
      nuevoMapa[keyTomaPorFecha(hoyStr, medId, h)] = true
    })
  })

  tomasRegistradas.value = nuevoMapa
}

const normalizarMedicamento = (item) => {
  const id = obtenerId(item)
  const fechaInicioNormalizada = item.fecha_inicio
    ? String(item.fecha_inicio).slice(0, 10)
    : (item.created_at ? String(item.created_at).slice(0, 10) : obtenerHoyISO())

  return {
    ...item,
    id,
    _id: id,
    horas: Array.isArray(item.horas) ? item.horas : [],
    dias: Array.isArray(item.dias) ? item.dias : [],
    fecha_inicio: fechaInicioNormalizada,
    fecha_fin: item.fecha_fin ? String(item.fecha_fin).slice(0, 10) : null,
    tomas_historial: item.tomas_historial && typeof item.tomas_historial === 'object' ? item.tomas_historial : {}
  }
}

// Carga reactiva con AbortController al cambiar de paciente
watch(paciente, async (emailPaciente, _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  medicamentos.value = []
  tomasRegistradas.value = {}
  errorMedicamentos.value = ''
  cargandoMedicamentos.value = true

  try {
    const respuesta = await api.get('/medicamentos', {
      params: emailPaciente ? { paciente_email: emailPaciente } : undefined,
      headers: construirHeaders(),
      signal: controller.signal
    })

    if (controller.signal.aborted) return

    const raw = respuesta.data?.data ?? respuesta.data
    if (!Array.isArray(raw)) throw new Error('Formato de respuesta inválido')

    const formateados = raw.map(normalizarMedicamento)
    medicamentos.value = formateados
    sincronizarMapaTomasDesdeBackend(formateados)
  } catch (err) {
    if (!controller.signal.aborted && err?.name !== 'CanceledError') {
      errorMedicamentos.value = err.response?.data?.message || 'No se pudieron cargar los medicamentos.'
    }
  } finally {
    if (!controller.signal.aborted) {
      cargandoMedicamentos.value = false
    }
  }
}, { immediate: true })

// Sincronización mensual complementaria si el backend expone /medicamentos/tomas
const periodo = computed(() => `${anioActual.value}-${String(mesActualIndex.value + 1).padStart(2, '0')}`)

watch([paciente, periodo], async ([emailPaciente, mes], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  errorTomas.value = ''

  try {
    const { data } = await api.get('/medicamentos/tomas', {
      params: { mes, ...(emailPaciente ? { paciente_email: emailPaciente } : {}) },
      headers: construirHeaders(),
      signal: controller.signal
    })

    if (!controller.signal.aborted && Array.isArray(data?.data)) {
      const mapaMes = { ...tomasRegistradas.value }
      data.data.forEach((toma) => {
        if (toma?.fecha && toma?.medicamento_id && toma?.hora) {
          mapaMes[keyTomaPorFecha(toma.fecha, String(toma.medicamento_id), toma.hora)] = true
        }
      })
      tomasRegistradas.value = mapaMes
    }
  } catch (_) {
    // Si el backend solo usa tomas_historial embebido, no bloquea la vista
  } finally {
    if (!controller.signal.aborted) {
      tomasCargadas.value = true
    }
  }
}, { immediate: true })

const recargarTodo = async () => {
  const actual = paciente.value
  paciente.value = actual === '' ? '__reload__' : ''
  await Promise.resolve()
  paciente.value = actual
}

// Sincronización silenciosa en segundo plano (Smartwatch / Móvil)
let intervaloSync = null

const sincronizarSilencioso = async () => {
  if (modal.value.abierto || guardando.value || Boolean(tomaPendiente.value) || Boolean(eliminandoId.value)) {
    return
  }

  try {
    const emailPaciente = paciente.value
    const respuesta = await api.get('/medicamentos', {
      params: emailPaciente ? { paciente_email: emailPaciente } : undefined,
      headers: construirHeaders()
    })

    if (paciente.value !== emailPaciente) return

    const datos = respuesta.data?.data ?? respuesta.data
    if (Array.isArray(datos)) {
      const formateados = datos.map(normalizarMedicamento)
      if (JSON.stringify(medicamentos.value) !== JSON.stringify(formateados)) {
        medicamentos.value = formateados
      }
      sincronizarMapaTomasDesdeBackend(formateados)
    }
  } catch (_) {}
}

// Lógica de calendario y agenda diaria
const obtenerNombreDiaSemana = (dia) => {
  const fecha = new Date(anioActual.value, mesActualIndex.value, dia)
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
  return dias[fecha.getDay()]
}

const obtenerFechaISO = (dia) => {
  const mm = String(mesActualIndex.value + 1).padStart(2, '0')
  const dd = String(dia).padStart(2, '0')
  return `${anioActual.value}-${mm}-${dd}`
}

const obtenerMedicamentosParaDia = (dia) => {
  const diaSemana = obtenerNombreDiaSemana(dia)
  const fechaStr = obtenerFechaISO(dia)

  return medicamentos.value.filter(med => {
    const diasNormalizados = (med.dias || []).map(d => String(d).toLowerCase())
    const coincideDia =
      diasNormalizados.length === 0 ||
      diasNormalizados.includes(diaSemana) ||
      diasNormalizados.includes('todos') ||
      diasNormalizados.includes('diario')

    const fechaInicioEfectiva = med.fecha_inicio
      ? String(med.fecha_inicio).slice(0, 10)
      : (med.created_at ? String(med.created_at).slice(0, 10) : obtenerHoyISO())

    const despuesDeInicio = fechaStr >= fechaInicioEfectiva
    const antesDeFin = !med.fecha_fin || fechaStr <= String(med.fecha_fin).slice(0, 10)

    return coincideDia && despuesDeInicio && antesDeFin
  })
}

const estaTomaCompletada = (dia, med, hora) => {
  const medId = obtenerId(med)
  if (!medId) return false

  const fechaIso = obtenerFechaISO(dia)
  if (tomasRegistradas.value[keyTomaPorFecha(fechaIso, medId, hora)]) return true

  const historial = med.tomas_historial || {}
  return Array.isArray(historial[fechaIso]) && historial[fechaIso].includes(hora)
}

const alternarEstadoToma = async (dia, med, hora) => {
  if (soloLectura.value || !tomasCargadas.value || tomaPendiente.value) return

  const medId = obtenerId(med)
  if (!medId) return

  const fechaIso = obtenerFechaISO(dia)
  const k = keyTomaPorFecha(fechaIso, medId, hora)
  const estadoPrevio = estaTomaCompletada(dia, med, hora)
  const nuevoEstado = !estadoPrevio

  tomaPendiente.value = k

  // Actualización optimista
  tomasRegistradas.value = {
    ...tomasRegistradas.value,
    [k]: nuevoEstado
  }

  if (!med.tomas_historial || typeof med.tomas_historial !== 'object') {
    med.tomas_historial = {}
  }
  const setDia = new Set(Array.isArray(med.tomas_historial[fechaIso]) ? med.tomas_historial[fechaIso] : [])
  if (nuevoEstado) setDia.add(hora)
  else setDia.delete(hora)
  med.tomas_historial[fechaIso] = [...setDia]

  if (fechaIso === obtenerHoyISO()) {
    med.horas_tomadas_hoy = [...setDia]
  }

  try {
    const res = await api.post(
      `/medicamentos/${encodeURIComponent(medId)}/tomar`,
      { hora, tomado: nuevoEstado, fecha: fechaIso, origen: 'Web' },
      { headers: construirHeaders() }
    )

    if (res.data?.tomas_historial) {
      med.tomas_historial = res.data.tomas_historial
    }
    if (Array.isArray(res.data?.horas_tomadas_hoy)) {
      med.horas_tomadas_hoy = res.data.horas_tomadas_hoy
    }
  } catch (error) {
    // Reversión exacta ante fallo de red o validación
    tomasRegistradas.value = {
      ...tomasRegistradas.value,
      [k]: estadoPrevio
    }
    const setRevertido = new Set(Array.isArray(med.tomas_historial[fechaIso]) ? med.tomas_historial[fechaIso] : [])
    if (estadoPrevio) setRevertido.add(hora)
    else setRevertido.delete(hora)
    med.tomas_historial[fechaIso] = [...setRevertido]

    if (fechaIso === obtenerHoyISO()) {
      med.horas_tomadas_hoy = [...setRevertido]
    }

    mostrarAlerta(error.response?.data?.message || 'No se pudo sincronizar la toma con el servidor', 'error')
  } finally {
    tomaPendiente.value = ''
  }
}

const kpis = computed(() => {
  const medsDia = obtenerMedicamentosParaDia(diaSeleccionado.value)
  let totalDosis = 0
  let completadas = 0

  medsDia.forEach(med => {
    (med.horas || []).forEach(hora => {
      totalDosis++
      if (estaTomaCompletada(diaSeleccionado.value, med, hora)) {
        completadas++
      }
    })
  })

  return {
    total: totalDosis,
    completados: completadas,
    pendientes: Math.max(0, totalDosis - completadas)
  }
})

// Modal y Validaciones de Formulario
const modal = ref({ abierto: false, esEdicion: false, idEdicion: null })

const diasSemanaOpciones = [
  { clave: 'lunes', etiqueta: 'Lun' },
  { clave: 'martes', etiqueta: 'Mar' },
  { clave: 'miércoles', etiqueta: 'Mié' },
  { clave: 'jueves', etiqueta: 'Jue' },
  { clave: 'viernes', etiqueta: 'Vie' },
  { clave: 'sábado', etiqueta: 'Sáb' },
  { clave: 'domingo', etiqueta: 'Dom' }
]

const formulario = ref({
  nombre: '',
  dosis: '',
  unidad: 'mg',
  instrucciones: 'Con alimentos',
  dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
  fechaInicio: obtenerHoyISO(),
  fechaFin: '',
  horasLista: [{ valor: '08:30' }]
})

const abrirModalNuevo = () => {
  if (soloLectura.value || guardando.value) return
  errorGuardado.value = ''
  const diaActualSemana = obtenerNombreDiaSemana(diaSeleccionado.value)
  modal.value = { abierto: true, esEdicion: false, idEdicion: null }
  formulario.value = {
    nombre: '',
    dosis: '',
    unidad: 'mg',
    instrucciones: 'Con alimentos',
    dias: [diaActualSemana],
    fechaInicio: obtenerHoyISO(),
    fechaFin: '',
    horasLista: [{ valor: '08:30' }]
  }
}

const abrirModalEditar = (med) => {
  if (soloLectura.value || guardando.value) return
  errorGuardado.value = ''
  const targetId = obtenerId(med)
  modal.value = { abierto: true, esEdicion: true, idEdicion: targetId }

  formulario.value = {
    nombre: med.nombre || '',
    dosis: med.dosis || '',
    unidad: med.unidad || 'mg',
    instrucciones: med.instrucciones || 'Sin notas',
    dias: med.dias && med.dias.length > 0
      ? [...med.dias]
      : ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
    fechaInicio: med.fecha_inicio ? String(med.fecha_inicio).slice(0, 10) : obtenerHoyISO(),
    fechaFin: med.fecha_fin || '',
    horasLista: (med.horas && med.horas.length > 0)
      ? med.horas.map(h => ({ valor: h }))
      : [{ valor: '08:30' }]
  }
}

const cerrarModal = () => {
  if (guardando.value) return
  errorGuardado.value = ''
  modal.value.abierto = false
}

const seleccionarTodosLosDias = () => {
  formulario.value.dias = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
}

const alternarDiaFormulario = (diaClave) => {
  const idx = formulario.value.dias.indexOf(diaClave)
  if (idx > -1) {
    if (formulario.value.dias.length > 1) {
      formulario.value.dias.splice(idx, 1)
    }
  } else {
    formulario.value.dias.push(diaClave)
  }
}

const agregarHorarioFormulario = () => {
  formulario.value.horasLista.push({ valor: '12:00' })
}

const removerHorarioFormulario = (idx) => {
  if (formulario.value.horasLista.length > 1) {
    formulario.value.horasLista.splice(idx, 1)
  }
}

const formatearHora = (horaRaw) => {
  if (!horaRaw) return ''
  const h = String(horaRaw).trim()
  if (h.includes(':')) {
    const [p1, p2] = h.split(':')
    return `${p1.padStart(2, '0')}:${p2.padEnd(2, '0').slice(0, 2)}`
  }
  const num = parseInt(h, 10)
  if (!isNaN(num)) {
    return `${String(num).padStart(2, '0')}:00`
  }
  return h
}

const guardarMedicamento = async () => {
  if (guardando.value || soloLectura.value) return
  errorGuardado.value = ''

  const nombreLimpio = formulario.value.nombre.trim()
  const dosisLimpia = formulario.value.dosis.trim()

  if (!nombreLimpio || !dosisLimpia) {
    errorGuardado.value = 'El nombre y la dosis del medicamento son obligatorios.'
    return
  }

  // Validación de unicidad: evita duplicados de tratamientos vigentes
  const nombreBuscado = normalizarTextoComparacion(nombreLimpio)
  const hoy = obtenerHoyISO()

  const medicamentoDuplicado = medicamentos.value.find((med) => {
    if (modal.value.esEdicion && obtenerId(med) === modal.value.idEdicion) {
      return false
    }
    const estaVencido = med.fecha_fin && String(med.fecha_fin).slice(0, 10) < hoy
    if (estaVencido) {
      return false
    }
    return normalizarTextoComparacion(med.nombre) === nombreBuscado
  })

  if (medicamentoDuplicado) {
    errorGuardado.value = `Ya tienes un tratamiento activo de "${medicamentoDuplicado.nombre}". Edítalo en la lista para agregar horarios o ajustar la dosis.`
    return
  }

  // Deduplicar y ordenar horarios para evitar colisiones de llaves en calendario
  const horasUnicas = [...new Set(
    formulario.value.horasLista
      .map(h => formatearHora(h.valor))
      .filter(Boolean)
  )].sort()

  if (horasUnicas.length === 0) {
    errorGuardado.value = 'Debes especificar al menos un horario válido.'
    return
  }

  if (!Array.isArray(formulario.value.dias) || formulario.value.dias.length === 0) {
    errorGuardado.value = 'Selecciona al menos un día de la semana.'
    return
  }

  const fechaInicioFinal = formulario.value.fechaInicio || obtenerHoyISO()
  const fechaFinFinal = formulario.value.fechaFin || null

  if (fechaFinFinal && fechaFinFinal < fechaInicioFinal) {
    errorGuardado.value = 'La fecha de fin no puede ser anterior a la fecha de inicio.'
    return
  }

  const email = obtenerEmailUsuarioActivo()
  const esDiario = formulario.value.dias.length >= 7

  const payload = {
    user_email: email || null,
    nombre: nombreLimpio,
    dosis: dosisLimpia,
    unidad: formulario.value.unidad,
    instrucciones: formulario.value.instrucciones.trim() || 'Sin notas',
    frecuencia: esDiario ? 'Diario' : 'Personalizado',
    dias: [...formulario.value.dias],
    horas: horasUnicas,
    fecha_inicio: fechaInicioFinal,
    fecha_fin: fechaFinFinal
  }

  guardando.value = true
  try {
    const esEdicion = modal.value.esEdicion
    const idEdicion = modal.value.idEdicion

    const res = esEdicion
      ? await api.put(`/medicamentos/${encodeURIComponent(idEdicion)}`, payload, { headers: construirHeaders() })
      : await api.post('/medicamentos', payload, { headers: construirHeaders() })

    const datoServidor = res.data?.data
    const idConfirmado = datoServidor ? obtenerId(datoServidor) : (esEdicion ? idEdicion : '')

    if (res.data?.status === 'error' || !idConfirmado) {
      throw new Error(res.data?.message || 'El servidor no confirmó el registro del medicamento.')
    }

    const medicamentoFinal = normalizarMedicamento(
      datoServidor || { ...payload, _id: idConfirmado, id: idConfirmado }
    )

    if (esEdicion) {
      medicamentos.value = medicamentos.value.map(m =>
        obtenerId(m) === idConfirmado ? medicamentoFinal : m
      )
      mostrarAlerta('Medicamento actualizado correctamente', 'exito')
    } else {
      medicamentos.value = [...medicamentos.value, medicamentoFinal]
      mostrarAlerta('Medicamento agendado correctamente', 'exito')
    }

    modal.value.abierto = false
  } catch (error) {
    const erroresValidacion = error.response?.data?.errors
    if (erroresValidacion && typeof erroresValidacion === 'object') {
      errorGuardado.value = Object.values(erroresValidacion).flat()[0]
    } else {
      errorGuardado.value = error.response?.data?.message || error.message || 'Error al guardar el medicamento en el servidor.'
    }
  } finally {
    guardando.value = false
  }
}

const eliminarMedicamento = async (med) => {
  const targetId = obtenerId(med)
  if (!targetId || soloLectura.value || eliminandoId.value) return

  const emailContexto = paciente.value
  eliminandoId.value = targetId

  try {
    const { data } = await api.delete(`/medicamentos/${encodeURIComponent(targetId)}`, {
      headers: construirHeaders()
    })

    if (data?.status === 'error' || (typeof data?.deleted_count === 'number' && data.deleted_count === 0)) {
      throw new Error(data?.message || 'No se pudo confirmar la eliminación en la base de datos.')
    }

    if (paciente.value === emailContexto) {
      medicamentos.value = medicamentos.value.filter(m => obtenerId(m) !== targetId)
    }
    mostrarAlerta('Medicamento eliminado correctamente', 'exito')
  } catch (error) {
    mostrarAlerta(error.response?.data?.message || error.message || 'No se pudo eliminar el medicamento.', 'error')
  } finally {
    eliminandoId.value = ''
  }
}

onMounted(async () => {
  intervaloSync = setInterval(sincronizarSilencioso, 4000)
  window.addEventListener('focus', sincronizarSilencioso)

  if (['administrador', 'cuidador'].includes(auth.usuario?.rol)) {
    try {
      const { data } = await api.get('/usuarios', { headers: construirHeaders() })
      const lista = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : [])
      pacientes.value = lista.filter(usuario => usuario.rol === 'paciente' && usuario.email)
    } catch {
      errorPacientes.value = 'No se pudo cargar la lista de pacientes supervisados.'
    }
  }
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
  if (alertaTimer) clearTimeout(alertaTimer)
  window.removeEventListener('focus', sincronizarSilencioso)
})
</script>