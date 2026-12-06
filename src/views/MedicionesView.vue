<template>
  <div class="space-y-6">
    <!-- Banner de Alerta / Error (solo visible fuera de los modales) -->
    <div
      v-if="alerta.mostrar && !modalAbierto && !modalConfirmarLimpieza"
      role="alert"
      :class="[
        'p-4 rounded-xl flex items-center justify-between shadow-sm border transition-all',
        alerta.tipo === 'exito'
          ? 'bg-[#E6F5EC] text-[#1F3B3D] border-[#3FA672]/30'
          : 'bg-[#FDECEC] text-[#D64545] border-[#D64545]/30'
      ]"
    >
      <div class="flex items-center space-x-2.5">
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

    <!-- Encabezado Principal + Estado Galaxy Watch 6 + Botones -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <div class="flex items-center gap-3 flex-wrap">
          <h1 class="text-2xl font-bold text-[#1F3B3D]">Mediciones de Salud</h1>
          <span
            v-if="estadoReloj"
            :class="[
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
              estadoReloj.conectado
                ? 'bg-[#E6F5EC] text-[#1F3B3D] border-[#3FA672]/30'
                : 'bg-[#F4F8F7] text-[#5C7678] border-[#DFE9E7]'
            ]"
          >
            <span
              :class="[
                'w-2 h-2 rounded-full',
                estadoReloj.conectado ? 'bg-[#3FA672] animate-pulse' : 'bg-[#94A3B8]'
              ]"
            ></span>
            {{ estadoReloj.dispositivo || 'Galaxy Watch 6' }}
            <span>• {{ estadoReloj.conectado ? 'Conectado' : 'Desconectado' }}</span>
            <span v-if="estadoReloj.conectado && estadoReloj.bateria?.valor" class="text-[#5C7678] font-medium">
              ({{ estadoReloj.bateria.valor }}%)
            </span>
          </span>
        </div>
        <p class="text-sm text-[#5C7678] mt-0.5">
          Telemetría en tiempo real y registro automático de lecturas clínicamente significativas
        </p>
      </div>

      <div class="flex items-center gap-2.5 flex-wrap">
        <button
          type="button"
          :disabled="cargando || guardando || limpiandoTodo || mediciones.length === 0"
          @click="modalConfirmarLimpieza = true"
          class="inline-flex items-center justify-center px-3.5 py-2.5 bg-[#FFFFFF] hover:bg-[#FDECEC] text-[#D64545] border border-[#D64545]/30 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-sm rounded-xl shadow-xs transition-colors space-x-1.5"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
          <span>Eliminar todo</span>
        </button>

        <button
          type="button"
          :disabled="cargando || guardando || limpiandoTodo"
          @click="abrirModalNuevo"
          class="inline-flex items-center justify-center px-4 py-2.5 bg-[#2D6E73] hover:bg-[#1B494D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-sm transition-colors space-x-2"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>Nueva Medición</span>
        </button>
      </div>
    </div>

    <!-- Estado de Carga o Error Inicial -->
    <div v-if="errorCarga" role="alert" class="p-3.5 rounded-xl bg-[#FDECEC] border border-[#D64545]/30 text-sm text-[#D64545] font-medium flex items-center justify-between">
      <span>{{ errorCarga }}</span>
      <button type="button" @click="cargarTodo" class="text-xs font-bold underline hover:opacity-80">
        Reintentar
      </button>
    </div>
    <div v-else-if="cargando" role="status" class="flex items-center space-x-2 text-sm text-[#5C7678] font-medium">
      <svg class="w-4 h-4 animate-spin text-[#2D6E73]" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
      </svg>
      <span>Sincronizando signos vitales…</span>
    </div>

    <!-- Tarjetas de Resumen Rápido -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="cat in tarjetasResumen"
        :key="cat.tipo"
        class="bg-[#FFFFFF] p-5 rounded-2xl border border-[#DFE9E7] shadow-sm flex items-center justify-between"
      >
        <div>
          <p class="text-xs font-semibold text-[#5C7678] uppercase tracking-wider">{{ cat.tipo }}</p>
          <p class="text-xl font-extrabold text-[#1F3B3D] mt-1">
            {{ obtenerUltimoValor(cat) }}
            <span class="text-xs font-normal text-[#5C7678]">{{ cat.unidad }}</span>
          </p>
          <p v-if="obtenerSubtextoTarjeta(cat)" class="text-[11px] text-[#5C7678] mt-1">
            {{ obtenerSubtextoTarjeta(cat) }}
          </p>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#E9F2F1] text-[#2D6E73] flex items-center justify-center shrink-0">
          <svg v-if="cat.icono === 'presion'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
          <svg v-else-if="cat.icono === 'pulso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          <svg v-else-if="cat.icono === 'glucosa'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25c-5.385 5.385-8.25 9.188-8.25 12.75a8.25 8.25 0 1016.5 0c0-3.562-2.865-7.365-8.25-12.75z" />
          </svg>
          <svg v-else-if="cat.icono === 'oxigeno'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <svg v-else-if="cat.icono === 'pasos'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <svg v-else-if="cat.icono === 'temperatura'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
          </svg>
          <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Lista de Mediciones Significativas -->
    <div class="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE9E7] shadow-sm">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 class="text-lg font-bold text-[#1F3B3D]">Historial de Lecturas Significativas</h2>
          <p class="text-xs text-[#5C7678]">Muestras cada 15 min, cambios bruscos, alertas fuera de rango y resúmenes diarios</p>
        </div>

        <div class="flex items-center gap-2">
          <div class="inline-flex rounded-xl bg-[#F4F8F7] p-1 border border-[#DFE9E7]">
            <button
              v-for="tab in filtrosOrigen"
              :key="tab.valor"
              type="button"
              @click="filtroOrigen = tab.valor"
              :class="[
                'px-3 py-1 text-xs font-semibold rounded-lg transition-colors',
                filtroOrigen === tab.valor
                  ? 'bg-[#2D6E73] text-white shadow-xs'
                  : 'text-[#5C7678] hover:text-[#1F3B3D]'
              ]"
            >
              {{ tab.etiqueta }}
            </button>
          </div>
          <span class="text-xs text-[#5C7678] font-medium pl-1">
            {{ medicionesFiltradas.length }} reg.
          </span>
        </div>
      </div>

      <div v-if="!cargando && medicionesFiltradas.length === 0" class="text-center py-12 text-[#5C7678] text-sm">
        No hay mediciones registradas. El historial está limpio y listo para nuevas lecturas.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="item in medicionesFiltradas"
          :key="obtenerId(item)"
          :class="[
            'p-4 rounded-xl border flex items-center justify-between transition-colors',
            esLecturaAnomala(item)
              ? 'bg-[#FDECEC]/60 border-[#D64545]/40'
              : 'bg-[#F4F8F7] hover:bg-[#E9F2F1]/60 border-[#DFE9E7]'
          ]"
        >
          <div class="flex items-center space-x-3">
            <div
              :class="[
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                esLecturaAnomala(item)
                  ? 'bg-[#FDECEC] text-[#D64545]'
                  : 'bg-[#E9F2F1] text-[#2D6E73]'
              ]"
            >
              <svg v-if="obtenerIconoTipo(item.tipo_medicion) === 'presion'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'pulso'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'glucosa'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 2.25c-5.385 5.385-8.25 9.188-8.25 12.75a8.25 8.25 0 1016.5 0c0-3.562-2.865-7.365-8.25-12.75z" />
              </svg>
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'oxigeno'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'pasos'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <svg v-else-if="obtenerIconoTipo(item.tipo_medicion) === 'temperatura'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
              </svg>
              <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <p class="font-bold text-[#1F3B3D] text-sm">
                  {{ item.tipo_medicion }}:
                  <span :class="esLecturaAnomala(item) ? 'text-[#D64545] font-extrabold' : 'text-[#2D6E73] font-extrabold'">
                    {{ item.valor }} {{ item.unidad }}
                  </span>
                </p>
                <span
                  v-if="esLecturaAnomala(item)"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D64545] text-white"
                >
                  Fuera de rango
                </span>
                <span
                  v-else-if="esDeReloj(item)"
                  class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E9F2F1] text-[#2D6E73]"
                >
                  Galaxy Watch
                </span>
              </div>
              <p class="text-xs text-[#5C7678] mt-0.5">
                {{ item.fecha_hora || 'Reciente' }} {{ item.notas ? '• ' + item.notas : '' }}
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="eliminarMedicion(item)"
            :disabled="eliminando.has(obtenerId(item)) || guardando || limpiandoTodo"
            aria-label="Eliminar medición"
            class="p-2 text-[#5C7678] hover:text-[#D64545] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg hover:bg-[#FDECEC] transition-colors"
            title="Eliminar medición"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Confirmación para Eliminar Todo el Historial -->
    <div
      v-if="modalConfirmarLimpieza"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-limpiar-titulo"
      @keydown.esc="!limpiandoTodo && (modalConfirmarLimpieza = false)"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1B]/60 backdrop-blur-xs"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#DFE9E7]">
        <div class="flex items-center space-x-3 mb-3">
          <div class="w-10 h-10 rounded-xl bg-[#FDECEC] text-[#D64545] flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h3 id="modal-limpiar-titulo" class="text-base font-bold text-[#1F3B3D]">
            ¿Eliminar todo el historial?
          </h3>
        </div>

        <p class="text-xs text-[#5C7678] leading-relaxed mb-5">
          Se eliminarán permanentemente los <strong class="text-[#1F3B3D]">{{ mediciones.length }} registros</strong> de mediciones de tu cuenta y se reiniciarán las tarjetas de telemetría para comenzar pruebas desde cero.
        </p>

        <div class="flex items-center justify-end space-x-2.5">
          <button
            type="button"
            :disabled="limpiandoTodo"
            @click="modalConfirmarLimpieza = false"
            class="px-4 py-2 text-xs font-semibold text-[#5C7678] hover:text-[#1F3B3D] disabled:opacity-40 bg-[#F4F8F7] hover:bg-[#E9F2F1] rounded-xl transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            :disabled="limpiandoTodo"
            @click="eliminarTodoHistorial"
            class="px-4 py-2 text-xs font-bold text-white bg-[#D64545] hover:bg-[#B83232] disabled:opacity-60 rounded-xl shadow-xs transition-colors"
          >
            {{ limpiandoTodo ? 'Eliminando…' : 'Sí, vaciar historial' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Estricto con Validación Médica -->
    <div
      v-if="modalAbierto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-medicion-titulo"
      @keydown.esc="cerrarModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1B]/60 backdrop-blur-xs"
    >
      <div class="bg-[#FFFFFF] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DFE9E7] relative">
        <div class="flex items-center justify-between border-b border-[#DFE9E7] pb-4 mb-4">
          <h3 id="modal-medicion-titulo" class="text-lg font-bold text-[#1F3B3D]">Registrar Signo Vital</h3>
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

        <form @submit.prevent="guardarMedicion" class="space-y-4">
          <p
            v-if="alerta.mostrar && alerta.tipo === 'error'"
            role="alert"
            class="rounded-xl bg-[#FDECEC] border border-[#D64545]/30 p-3 text-xs font-semibold text-[#D64545]"
          >
            {{ alerta.mensaje }}
          </p>

          <div>
            <label class="block text-xs font-bold text-[#1F3B3D] uppercase mb-1">Tipo de Medición</label>
            <select
              v-model="formulario.tipo_medicion"
              @change="actualizarUnidadYRangos"
              required
              class="w-full px-3.5 py-2 text-sm border border-[#DFE9E7] text-[#1F3B3D] rounded-xl focus:ring-2 focus:ring-[#4A9C9C]/30 focus:border-[#2D6E73] outline-none bg-[#FFFFFF] font-medium"
            >
              <option value="" disabled>Selecciona el tipo de medición</option>
              <option v-for="cat in categoriasManuales" :key="cat.tipo" :value="cat.tipo">
                {{ cat.tipo }} ({{ cat.unidad }})
              </option>
            </select>
          </div>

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
              {{ guardando ? 'Guardando…' : 'Guardar Medición' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const auth = useAuthStore()

const mediciones = ref([])
const estadoReloj = ref(null)
const modalAbierto = ref(false)
const modalConfirmarLimpieza = ref(false)
const cargando = ref(false)
const errorCarga = ref('')
const guardando = ref(false)
const limpiandoTodo = ref(false)
const eliminando = ref(new Set())
const filtroOrigen = ref('todos')

const filtrosOrigen = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'reloj', etiqueta: 'Galaxy Watch' },
  { valor: 'manual', etiqueta: 'Manual' }
]

const alerta = ref({ mostrar: false, mensaje: '', tipo: 'exito' })
let temporizadorAlerta = null

const mostrarAlerta = (msg, tipo = 'exito') => {
  alerta.value = { mostrar: true, mensaje: msg, tipo }
  clearTimeout(temporizadorAlerta)
  if (tipo === 'exito') {
    temporizadorAlerta = setTimeout(() => { alerta.value.mostrar = false }, 4000)
  }
}

const tarjetasResumen = [
  {
    tipo: 'Frecuencia Cardíaca',
    alias: ['frecuencia cardíaca', 'frecuencia cardiaca', 'pulso'],
    campoVivo: 'frecuencia_cardiaca',
    unidad: 'bpm',
    icono: 'pulso',
    ejemplo: '72',
    min: 30,
    max: 220,
    step: 1
  },
  {
    tipo: 'Oxígeno en Sangre',
    alias: ['oxígeno en sangre', 'oxigeno en sangre', 'saturación de oxígeno', 'saturacion de oxigeno', 'spo2'],
    campoVivo: 'oxigeno_sangre',
    unidad: '%SpO₂',
    icono: 'oxigeno',
    ejemplo: '98',
    min: 50,
    max: 100,
    step: 1
  },
  {
    tipo: 'Pasos Diarios',
    alias: ['pasos diarios', 'pasos'],
    campoVivo: 'pasos_diarios',
    unidad: 'pasos',
    icono: 'pasos',
    soloReloj: true
  },
  {
    tipo: 'Presión Arterial',
    alias: ['presión arterial', 'presion arterial'],
    unidad: 'mmHg',
    icono: 'presion',
    ejemplo: '120/80',
    min: 50,
    max: 250,
    step: 1
  },
  {
    tipo: 'Glucosa en Sangre',
    alias: ['glucosa en sangre', 'glucosa'],
    unidad: 'mg/dL',
    icono: 'glucosa',
    ejemplo: '95',
    min: 40,
    max: 600,
    step: 1
  },
  {
    tipo: 'Temperatura Corporal',
    alias: ['temperatura corporal', 'temperatura'],
    unidad: '°C',
    icono: 'temperatura',
    ejemplo: '36.5',
    min: 30.0,
    max: 43.0,
    step: 0.1
  },
  {
    tipo: 'Peso Corporal',
    alias: ['peso corporal', 'peso'],
    unidad: 'kg',
    icono: 'peso',
    ejemplo: '68.5',
    min: 1.0,
    max: 350.0,
    step: 0.1
  }
]

const categoriasManuales = computed(() => tarjetasResumen.filter(c => !c.soloReloj))

const formulario = ref({
  tipo_medicion: 'Presión Arterial',
  sistolica: 120,
  diastolica: 80,
  valorNumerico: 95,
  unidad: 'mmHg',
  notas: 'En reposo'
})

const categoriaActual = computed(() => {
  return categoriasManuales.value.find(c => c.tipo === formulario.value.tipo_medicion) || categoriasManuales.value[0]
})

const obtenerId = (item) => String(item?._id || item?.id || '')

const esDeReloj = (item) => /watch|reloj|bluetooth|wear/i.test(String(item?.origen || ''))

const esLecturaAnomala = (item) => {
  const tipo = String(item?.tipo_medicion || '').toLowerCase()
  const val = parseFloat(String(item?.valor || '').replace(/[^\d.-]/g, ''))
  if (!Number.isFinite(val)) return false
  if (tipo.includes('cardíaca') || tipo.includes('cardiaca') || tipo.includes('pulso')) {
    return val > 100 || val < 55
  }
  if (tipo.includes('oxígeno') || tipo.includes('oxigeno') || tipo.includes('spo2')) {
    return val < 94
  }
  return false
}

const medicionesFiltradas = computed(() => {
  if (filtroOrigen.value === 'reloj') return mediciones.value.filter(esDeReloj)
  if (filtroOrigen.value === 'manual') return mediciones.value.filter(m => !esDeReloj(m))
  return mediciones.value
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

const normalizarMedicion = (m) => {
  const id = obtenerId(m)
  return { ...m, id, _id: id }
}

const ordenarPorFechaDesc = (lista) => {
  return [...lista].sort((a, b) => {
    const fa = String(a.fecha_hora || a.created_at || '')
    const fb = String(b.fecha_hora || b.created_at || '')
    return fb.localeCompare(fa)
  })
}

const obtenerIconoTipo = (tipo) => {
  const t = String(tipo || '').trim().toLowerCase()
  const cat = tarjetasResumen.find(
    c => c.tipo.toLowerCase() === t || (c.alias && c.alias.includes(t))
  )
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

const obtenerUltimoValor = (cat) => {
  if (cat.campoVivo && estadoReloj.value?.[cat.campoVivo]?.valor) {
    return estadoReloj.value[cat.campoVivo].valor
  }
  const aliasSet = new Set([cat.tipo.toLowerCase(), ...(cat.alias || [])])
  const coincidencia = mediciones.value.find(m =>
    aliasSet.has(String(m.tipo_medicion || '').trim().toLowerCase())
  )
  return coincidencia ? coincidencia.valor : '--'
}

const obtenerSubtextoTarjeta = (cat) => {
  if (cat.campoVivo && estadoReloj.value?.[cat.campoVivo]?.fecha_hora) {
    return `${estadoReloj.value.conectado ? 'En vivo' : 'Último'} • ${estadoReloj.value[cat.campoVivo].fecha_hora}`
  }
  return ''
}

const mensajeError = (error, alternativo) => {
  if (error.response?.status === 401) return 'Tu sesión venció. Vuelve a iniciar sesión.'
  if (error.response?.status === 403) return 'No tienes permiso para realizar esta operación.'
  const datos = error.response?.data
  const validacion = Object.values(datos?.errors ?? {}).flat().find(mensaje => typeof mensaje === 'string')
  return validacion || datos?.mensaje || datos?.message || alternativo
}

let controladorCarga = null

const cargarTodo = async (silencioso = false) => {
  if (controladorCarga && !silencioso) controladorCarga.abort()
  const controller = new AbortController()
  if (!silencioso) {
    controladorCarga = controller
    cargando.value = true
    errorCarga.value = ''
  }

  try {
    const [resMed, resEstado] = await Promise.all([
      api.get('/mediciones', { headers: construirHeaders(), signal: controller.signal }),
      api.get('/dispositivo/estado', { headers: construirHeaders(), signal: controller.signal }).catch(() => ({ data: { data: null } }))
    ])

    if (controller.signal.aborted) return

    const raw = resMed.data?.data ?? resMed.data
    if (!Array.isArray(raw)) throw new Error('Respuesta inválida del servidor.')

    const normalizadas = ordenarPorFechaDesc(raw.map(normalizarMedicion))
    if (JSON.stringify(mediciones.value) !== JSON.stringify(normalizadas)) {
      mediciones.value = normalizadas
    }

    estadoReloj.value = resEstado?.data?.data || null
  } catch (error) {
    if (!controller.signal.aborted && error?.name !== 'CanceledError' && !silencioso) {
      errorCarga.value = mensajeError(error, 'No se pudieron cargar las mediciones de salud.')
    }
  } finally {
    if (!controller.signal.aborted && !silencioso) {
      cargando.value = false
    }
  }
}

const sincronizarSilencioso = () => {
  if (modalAbierto.value || modalConfirmarLimpieza.value || guardando.value || limpiandoTodo.value || eliminando.value.size > 0) return
  cargarTodo(true)
}

const abrirModalNuevo = () => {
  if (guardando.value || limpiandoTodo.value) return
  alerta.value.mostrar = false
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

const cerrarModal = () => {
  if (guardando.value) return
  alerta.value.mostrar = false
  modalAbierto.value = false
}

const validarClinicamente = () => {
  const tipo = formulario.value.tipo_medicion

  if (tipo === 'Presión Arterial') {
    const sis = Number(formulario.value.sistolica)
    const dias = Number(formulario.value.diastolica)

    if (!Number.isFinite(sis) || !Number.isFinite(dias) || sis < 50 || sis > 250 || dias < 30 || dias > 150) {
      mostrarAlerta('Rango de Presión Arterial fuera de límites válidos (Sistólica: 50-250, Diastólica: 30-150).', 'error')
      return false
    }
    if (sis <= dias) {
      mostrarAlerta('La presión sistólica (alta) debe ser mayor que la diastólica (baja).', 'error')
      return false
    }
    return true
  }

  const val = Number(formulario.value.valorNumerico)
  const cat = categoriaActual.value

  if (formulario.value.valorNumerico === null || formulario.value.valorNumerico === '' || !Number.isFinite(val)) {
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
  if (guardando.value || !validarClinicamente()) return

  let valorFinal = ''
  if (formulario.value.tipo_medicion === 'Presión Arterial') {
    valorFinal = `${formulario.value.sistolica}/${formulario.value.diastolica}`
  } else {
    valorFinal = String(formulario.value.valorNumerico)
  }

  const fecha = new Date()
  const fechaFormateada = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')} ${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`

  const email = obtenerEmailUsuarioActivo()
  const payload = {
    user_email: email || null,
    tipo_medicion: formulario.value.tipo_medicion,
    valor: valorFinal,
    unidad: formulario.value.unidad,
    notas: formulario.value.notas,
    origen: 'Manual Web',
    fecha_hora: fechaFormateada
  }

  guardando.value = true
  alerta.value.mostrar = false
  try {
    const { status, data } = await api.post('/mediciones', payload, {
      headers: construirHeaders()
    })

    if (data?.guardado_historial === false) {
      modalAbierto.value = false
      mostrarAlerta(data.message || 'Lectura estable actualizada en tiempo real.', 'exito')
      return
    }

    const nuevo = data?.data
    const id = nuevo ? obtenerId(nuevo) : ''

    if ((status !== 201 && status !== 200) || data?.status !== 'success' || !id) {
      mostrarAlerta('El servidor no confirmó el guardado. Actualiza la lista antes de reintentar.', 'error')
      return
    }

    mediciones.value.unshift({ ...nuevo, _id: id, id })
    modalAbierto.value = false
    mostrarAlerta('Medición registrada correctamente', 'exito')
  } catch (error) {
    mostrarAlerta(mensajeError(error, 'No se pudo guardar la medición.'), 'error')
  } finally {
    guardando.value = false
  }
}

const eliminarMedicion = async (item) => {
  const targetId = obtenerId(item)
  if (!targetId) {
    mostrarAlerta('La medición no tiene un identificador válido.', 'error')
    return
  }
  if (eliminando.value.has(targetId) || guardando.value || limpiandoTodo.value) return

  const siguienteSet = new Set(eliminando.value)
  siguienteSet.add(targetId)
  eliminando.value = siguienteSet
  alerta.value.mostrar = false

  try {
    const { data } = await api.delete('/mediciones/' + encodeURIComponent(targetId), {
      headers: construirHeaders()
    })

    if (data?.status !== 'success' || !(data.deleted_count > 0)) {
      mostrarAlerta('El servidor no confirmó la eliminación de la medición.', 'error')
      return
    }

    mediciones.value = mediciones.value.filter(m => obtenerId(m) !== targetId)
    mostrarAlerta('Medición eliminada correctamente', 'exito')
  } catch (error) {
    mostrarAlerta(mensajeError(error, 'No se pudo eliminar la medición.'), 'error')
  } finally {
    const limpioSet = new Set(eliminando.value)
    limpioSet.delete(targetId)
    eliminando.value = limpioSet
  }
}

const eliminarTodoHistorial = async () => {
  if (limpiandoTodo.value) return

  limpiandoTodo.value = true
  alerta.value.mostrar = false
  try {
    const { data } = await api.delete('/mediciones', {
      headers: construirHeaders()
    })

    if (data?.status !== 'success') {
      mostrarAlerta('El servidor no confirmó la limpieza del historial.', 'error')
      return
    }

    mediciones.value = []
    estadoReloj.value = null
    modalConfirmarLimpieza.value = false
    mostrarAlerta(`Historial vaciado (${data.deleted_count ?? 0} registros eliminados).`, 'exito')
  } catch (error) {
    modalConfirmarLimpieza.value = false
    mostrarAlerta(mensajeError(error, 'No se pudo eliminar todo el historial.'), 'error')
  } finally {
    limpiandoTodo.value = false
  }
}

let intervaloSync = null

onMounted(() => {
  cargarTodo()
  intervaloSync = setInterval(sincronizarSilencioso, 4000)
  window.addEventListener('focus', sincronizarSilencioso)
})

onUnmounted(() => {
  if (intervaloSync) clearInterval(intervaloSync)
  if (controladorCarga) controladorCarga.abort()
  clearTimeout(temporizadorAlerta)
  window.removeEventListener('focus', sincronizarSilencioso)
})
</script>