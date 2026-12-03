<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold text-[#1F3B3D]">Bienvenido de nuevo</h2>
      <p class="text-sm text-[#5C7678] mt-1">
        Inicia sesión para continuar el monitoreo de tus pacientes.
      </p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Alerta de error -->
      <div
        v-if="authStore.error"
        class="p-3 bg-[#FDECEC] border border-[#D64545]/30 text-[#D64545] rounded-lg text-sm font-medium"
      >
        {{ authStore.error }}
      </div>

      <div>
        <label class="block text-sm font-semibold text-[#1F3B3D] mb-1">Correo electrónico</label>
        <input
          v-model="form.email"
          type="email"
          required
          class="w-full px-3.5 py-2.5 bg-white border border-[#DFE9E7] text-[#1F3B3D] rounded-lg focus:outline-none focus:border-[#2D6E73] focus:ring-2 focus:ring-[#4A9C9C]/30 text-sm transition"
          placeholder=""
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-[#1F3B3D] mb-1">Contraseña</label>
        <input
          v-model="form.password"
          type="password"
          required
          class="w-full px-3.5 py-2.5 bg-white border border-[#DFE9E7] text-[#1F3B3D] rounded-lg focus:outline-none focus:border-[#2D6E73] focus:ring-2 focus:ring-[#4A9C9C]/30 text-sm transition"
          placeholder=""
        />
      </div>

      <div class="flex items-center justify-between text-sm">
        <label class="flex items-center cursor-pointer">
          <input
            v-model="form.remember"
            type="checkbox"
            class="rounded border-[#DFE9E7] text-[#2D6E73] focus:ring-[#4A9C9C] accent-[#2D6E73]"
          />
          <span class="ml-2 text-[#5C7678]">Recordarme</span>
        </label>
        <a href="#" class="text-[#2D6E73] hover:text-[#1B494D] font-medium hover:underline transition-colors">
          ¿Olvidaste tu contraseña?
        </a>
      </div>

      <button
        type="submit"
        :disabled="authStore.cargando"
        class="w-full py-2.5 px-4 bg-[#2D6E73] hover:bg-[#1B494D] text-white font-semibold rounded-lg shadow-sm transition duration-150 flex items-center justify-center disabled:opacity-50 cursor-pointer"
      >
        <span v-if="authStore.cargando">Iniciando sesión...</span>
        <span v-else>Iniciar sesión</span>
      </button>

      <p class="text-center text-sm text-[#5C7678] mt-4">
        ¿Aún no tienes cuenta?
        <router-link to="/registro" class="text-[#2D6E73] hover:text-[#1B494D] font-semibold hover:underline transition-colors">
          Regístrate aquí
        </router-link>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: '',
  remember: false
})

const handleSubmit = async () => {
  try {
    await authStore.iniciarSesion({
      email: form.value.email,
      password: form.value.password
    })
    router.push('/dashboard')
  } catch (err) {
    console.error('Error al iniciar sesión:', err)
  }
}
</script>