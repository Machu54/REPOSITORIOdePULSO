<script setup></script>

<template>
  <div class="min-h-screen flex bg-[#F4F8F7] text-[#1F3B3D]">
    <!-- Panel de marca -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#1B494D] via-[#2D6E73] to-[#3FA672]">
      <div class="absolute inset-0 opacity-20 pointer-events-none">
        <svg class="h-full w-full" viewBox="0 0 400 400" preserveAspectRatio="none">
          <path d="M0 200h60l20-60 40 120 30-90 20 30h230" stroke="#FFFFFF" stroke-width="2" fill="none" opacity="0.55" />
          <path d="M0 260h100l15-40 35 90 25-70 15 20h210" stroke="#E9F2F1" stroke-width="2" fill="none" opacity="0.35" />
        </svg>
      </div>
      <div class="relative z-10 flex flex-col justify-between p-12 text-[#FFFFFF]">
        <div class="flex items-center gap-3">
          <div class="h-10 w-10 flex items-center justify-center rounded-xl bg-[#FFFFFF]/15 border border-[#FFFFFF]/25 backdrop-blur">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#FFFFFF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12h4l1.5-4L12 18l2-9 1.5 3H22" />
            </svg>
          </div>
          <span class="font-display font-extrabold text-2xl tracking-tight text-[#FFFFFF]">Pulso</span>
        </div>

        <div class="max-w-md">
          <h2 class="font-display text-3xl font-bold leading-tight mb-4 text-[#FFFFFF]">
            Cuidado conectado para quienes más importan.
          </h2>
          <p class="text-[#E9F2F1] text-sm leading-relaxed">
            Supervisa signos vitales, medicamentos y eventos médicos de tus adultos mayores
            en un solo lugar, con información clara y al momento.
          </p>
        </div>

        <div class="flex items-center gap-6 text-sm text-[#E9F2F1]">
          <div>
            <p class="text-2xl font-display font-bold text-[#FFFFFF]">24/7</p>
            <p>Monitoreo activo</p>
          </div>
          <div class="w-px h-10 bg-[#FFFFFF]/25"></div>
          <div>
            <p class="text-2xl font-display font-bold text-[#FFFFFF]">+12</p>
            <p>Indicadores de salud</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel de formulario -->
    <div class="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#F4F8F7]">
      <div class="w-full max-w-sm bg-[#FFFFFF] border border-[#DFE9E7] rounded-2xl p-6 sm:p-8 shadow-sm">
        <RouterView />
      </div>
    </div>
  </div>
</template>