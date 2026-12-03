<template>
  <div class="w-full max-w-md mx-auto">
    <div class="text-center mb-6">
      <h2 class="text-2xl font-bold text-slate-800">Crear cuenta en Pulso</h2>
      <p class="text-sm text-slate-500 mt-1">
        Regístrate como cuidador, familiar o médico para gestionar el cuidado de tu paciente
      </p>
    </div>

    <!-- Alerta de error -->
    <div
      v-if="errorMsg"
      class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
    >
      {{ errorMsg }}
    </div>

    <!-- Alerta de éxito -->
    <div
      v-if="successMsg"
      class="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"
    >
      {{ successMsg }}
    </div>

    <form @submit.prevent="handleRegister" class="space-y-4">
      <!-- Nombre completo -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          Nombre completo <span class="text-red-500">*</span>
        </label>
        <input
          v-model.trim="form.nombre"
          type="text"
          required
          placeholder="Ej. Dra. Sofía Ramírez / Carlos López"
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        />
      </div>

      <!-- Rol del responsable -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          ¿Cuál es tu rol? <span class="text-red-500">*</span>
        </label>
        <select
          v-model="form.rol"
          required
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        >
          <option value="cuidador">Cuidador</option>
          <option value="familiar">Familiar</option>
          <option value="doctor">Doctor / Personal Médico</option>
        </select>
      </div>

      <!-- Correo electrónico -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          Correo electrónico <span class="text-red-500">*</span>
        </label>
        <input
          v-model.trim="form.email"
          type="email"
          required
          placeholder="correo@ejemplo.com"
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        />
        <p v-if="form.email && !emailValido" class="text-xs text-red-600 mt-1">
          Ingresa un correo electrónico válido.
        </p>
      </div>

      <!-- Teléfono de contacto -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          Teléfono (WhatsApp para alertas) <span class="text-red-500">*</span>
        </label>
        <input
          v-model.trim="form.telefono"
          type="tel"
          minlength="10"
          maxlength="15"
          required
          placeholder="Ej. 3312345678 (10 dígitos)"
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        />
        <p v-if="form.telefono && !telefonoValido" class="text-xs text-red-600 mt-1">
          Ingresa un número de teléfono válido de al menos 10 dígitos.
        </p>
      </div>

      <!-- Contraseña con seguridad de 8 caracteres -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          Contraseña <span class="text-red-500">*</span>
        </label>
        <input
          v-model="form.password"
          type="password"
          minlength="8"
          required
          placeholder="Mínimo 8 caracteres"
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        />

        <!-- Indicadores de seguridad en tiempo real -->
        <ul class="mt-2 space-y-1 text-xs">
          <li :class="reglasPassword.longitud ? 'text-emerald-600 font-medium' : 'text-slate-500'">
            {{ reglasPassword.longitud ? '✓' : '•' }} Mínimo 8 caracteres
          </li>
          <li :class="reglasPassword.mayuscula ? 'text-emerald-600 font-medium' : 'text-slate-500'">
            {{ reglasPassword.mayuscula ? '✓' : '•' }} Al menos una letra mayúscula (A-Z)
          </li>
          <li :class="reglasPassword.minuscula ? 'text-emerald-600 font-medium' : 'text-slate-500'">
            {{ reglasPassword.minuscula ? '✓' : '•' }} Al menos una letra minúscula (a-z)
          </li>
          <li :class="reglasPassword.numero ? 'text-emerald-600 font-medium' : 'text-slate-500'">
            {{ reglasPassword.numero ? '✓' : '•' }} Al menos un número (0-9)
          </li>
        </ul>
      </div>

      <!-- Confirmar contraseña -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">
          Confirmar contraseña <span class="text-red-500">*</span>
        </label>
        <input
          v-model="form.passwordConfirm"
          type="password"
          minlength="8"
          required
          placeholder="Repite tu contraseña"
          class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
        />
        <p
          v-if="form.passwordConfirm && !passwordsCoinciden"
          class="text-xs text-red-600 mt-1"
        >
          Las contraseñas no coinciden.
        </p>
      </div>

      <!-- Checkbox de Aviso de Privacidad y Términos -->
      <div class="flex items-start gap-2.5 pt-1">
        <input
          id="aceptaLegal"
          v-model="form.aceptaTerminos"
          type="checkbox"
          required
          class="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600 cursor-pointer"
        />
        <label for="aceptaLegal" class="text-xs text-slate-600 leading-relaxed">
          He leído y acepto el
          <button
            type="button"
            @click="abrirModalLegal('privacidad')"
            class="text-teal-700 font-semibold underline hover:text-teal-800 cursor-pointer"
          >
            Aviso de Privacidad Integral
          </button>
          (incluyendo el consentimiento expreso para el tratamiento de datos personales sensibles de salud) y los
          <button
            type="button"
            @click="abrirModalLegal('terminos')"
            class="text-teal-700 font-semibold underline hover:text-teal-800 cursor-pointer"
          >
            Términos y Condiciones de Uso
          </button>
          de Pulso. <span class="text-red-500">*</span>
        </label>
      </div>

      <button
        type="submit"
        :disabled="loading || !formularioValido"
        class="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold transition-colors cursor-pointer"
      >
        {{ loading ? 'Creando cuenta...' : 'Registrarme' }}
      </button>

      <p v-if="!formularioValido" class="text-center text-xs text-slate-400">
        Completa todos los campos requeridos y cumple los requisitos de seguridad para continuar.
      </p>
    </form>

    <p class="text-center text-sm text-slate-600 mt-5">
      ¿Ya tienes una cuenta?
      <router-link
        to="/login"
        class="text-teal-700 font-semibold hover:underline"
      >
        Inicia sesión aquí
      </router-link>
    </p>

    <!-- MODAL LEGAL (AVISO DE PRIVACIDAD Y TÉRMINOS Y CONDICIONES) -->
    <div
      v-if="modalLegal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="modalLegal = null"
    >
      <div class="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <!-- Encabezado del Modal -->
        <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 class="text-lg font-bold text-slate-800">
            {{
              modalLegal === 'privacidad'
                ? 'Aviso de Privacidad Integral – "Pulso"'
                : 'Términos y Condiciones de Uso – "Pulso"'
            }}
          </h3>
          <button
            type="button"
            @click="modalLegal = null"
            class="text-slate-400 hover:text-slate-700 text-xl font-bold px-2 cursor-pointer"
          >
            ×
          </button>
        </div>

        <!-- Contenido con Scroll -->
        <div class="p-6 overflow-y-auto text-sm text-slate-700 space-y-4 leading-relaxed">
          <!-- TEXTO: AVISO DE PRIVACIDAD -->
          <template v-if="modalLegal === 'privacidad'">
            <p class="text-xs font-semibold uppercase tracking-wide text-teal-700">
              Salud y Bienestar • Aplicación Móvil y Plataforma Web
            </p>

            <div>
              <h4 class="font-bold text-slate-900">1. Responsable</h4>
              <p>
                El equipo de desarrollo del proyecto "Pulso" (Gestión de Cuidado para Adultos Mayores), de la carrera de Ingeniería en Desarrollo y Gestión de Software de la Universidad Tecnológica de la Zona Metropolitana de Guadalajara (UTZMG), con domicilio en Carretera Santa Cruz-San Isidro Km. 4.5, 45640 Santa Cruz de las Flores, Jalisco, es responsable del tratamiento de sus datos personales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">2. Datos personales que se recaban</h4>
              <ul class="list-disc pl-5 space-y-1">
                <li><strong>Identificación y contacto:</strong> nombre, edad, domicilio y teléfono del adulto mayor, y nombre, parentesco y teléfono de sus contactos de emergencia, familiares o tutores.</li>
                <li><strong>Datos personales sensibles:</strong> historial médico, medicamentos y horarios de toma, y constantes vitales y registros biométricos capturados por dispositivos vinculados (como frecuencia cardíaca, oxigenación en sangre, pasos y sueño).</li>
                <li><strong>Ubicación:</strong> la ubicación del dispositivo, en los casos en que usted active las funciones que la requieran.</li>
                <li><strong>Datos de uso:</strong> registro de alertas y de acciones de emergencia realizadas desde la aplicación o la plataforma web.</li>
              </ul>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">3. Finalidades</h4>
              <p class="font-medium text-slate-800">Finalidades necesarias para el servicio:</p>
              <ul class="list-disc pl-5 space-y-1">
                <li>Monitorear la salud y el bienestar del adulto mayor.</li>
                <li>Detectar situaciones de riesgo y enviar alertas de emergencia.</li>
                <li>Recordar la toma de medicamentos.</li>
                <li>Generar reportes de seguimiento para las personas autorizadas.</li>
              </ul>
              <p class="mt-1">
                <strong>Finalidades que no son necesarias:</strong> ninguna. Sus datos no se usan para publicidad, mercadotecnia ni venta de información.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">4. Consentimiento para datos sensibles</h4>
              <p>
                Para tratar sus datos personales sensibles requerimos su consentimiento expreso, que usted otorga al aceptar este aviso en la aplicación o en la plataforma web. Cuando la persona usuaria sea un adulto mayor que no pueda otorgarlo por sí misma, lo hará su tutor o representante legal acreditado.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">5. Transferencias de datos</h4>
              <p>
                Sus datos personales y sensibles podrán compartirse con los familiares, tutores legales y profesionales de la salud que usted haya autorizado previamente en la plataforma, con el único fin de brindar asistencia oportuna y seguimiento médico. No se realizarán otras transferencias sin su consentimiento, salvo las que exija una autoridad competente conforme a la ley.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">6. Medidas de seguridad</h4>
              <p>
                Implementamos medidas de seguridad técnicas, administrativas y físicas para proteger sus datos contra daño, pérdida, alteración, destrucción o acceso o uso no autorizado.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">7. Tecnologías en la plataforma web</h4>
              <p>
                La plataforma web puede utilizar cookies o tecnologías similares solo para mantener su sesión y su correcto funcionamiento. No se usan con fines publicitarios. Puede deshabilitarlas desde su navegador, aunque algunas funciones podrían dejar de operar.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">8. Derechos ARCO, revocación y limitación del uso</h4>
              <p>
                Usted tiene derecho a Acceder a sus datos, Rectificarlos, Cancelarlos u Oponerse a su tratamiento (derechos ARCO), así como a revocar su consentimiento y a limitar el uso o la divulgación de sus datos. Para ejercerlos, envíe una solicitud que incluya su nombre, un medio para recibir respuesta, un documento que acredite su identidad (o la representación legal) y la descripción clara de lo que solicita, por cualquiera de estos medios:
              </p>
              <ul class="list-disc pl-5 mt-1 space-y-1">
                <li><strong>Correo electrónico:</strong> contacto@pulso.com</li>
                <li><strong>Teléfono:</strong> 33 4981 5577</li>
                <li><strong>Domicilio:</strong> Carretera Santa Cruz-San Isidro Km. 4.5, 45640 Santa Cruz de las Flores, Jalisco.</li>
              </ul>
              <p class="mt-1">Le daremos respuesta en los plazos que establece la ley.</p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">9. Cambios al aviso de privacidad</h4>
              <p>
                Cualquier modificación a este aviso se le notificará a través de la aplicación y de la plataforma web.
              </p>
              <p class="text-xs text-slate-500 mt-2">Última actualización: 25 de noviembre de 2026</p>
            </div>
          </template>

          <!-- TEXTO: TÉRMINOS Y CONDICIONES -->
          <template v-else-if="modalLegal === 'terminos'">
            <p class="text-xs font-semibold uppercase tracking-wide text-teal-700">
              Salud y Bienestar • Aplicación Móvil y Plataforma Web
            </p>

            <div>
              <h4 class="font-bold text-slate-900">1. Aceptación</h4>
              <p>
                Estos Términos y Condiciones regulan el uso de la aplicación móvil y la plataforma web "Pulso" (en adelante, "Pulso"), desarrolladas por el equipo del proyecto "Pulso" (Gestión de Cuidado para Adultos Mayores), de la carrera de Ingeniería en Desarrollo y Gestión de Software de la Universidad Tecnológica de la Zona Metropolitana de Guadalajara (UTZMG), con domicilio en Carretera Santa Cruz-San Isidro Km. 4.5, 45640 Santa Cruz de las Flores, Jalisco (en adelante, "el Equipo"). Al instalar, registrarse o usar Pulso, usted declara haber leído y aceptado estos términos y el Aviso de Privacidad. Si no está de acuerdo, no debe usar Pulso.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">2. Qué es Pulso</h4>
              <p>Pulso es una herramienta de apoyo para el cuidado de adultos mayores. Permite, entre otras funciones:</p>
              <ul class="list-disc pl-5 space-y-1">
                <li>Programar recordatorios de medicamentos y registrar su toma.</li>
                <li>Consultar constantes vitales y datos de bienestar capturados por dispositivos vinculados.</li>
                <li>Configurar alertas y contactos de emergencia.</li>
                <li>Iniciar llamadas y mensajes de ayuda a contactos y a servicios de emergencia.</li>
                <li>Compartir información con familiares, tutores y profesionales de la salud autorizados.</li>
              </ul>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">3. Pulso no es un dispositivo médico ni un servicio de emergencias</h4>
              <p>
                Pulso es una herramienta de apoyo y seguimiento. No es un dispositivo médico, no diagnostica, no trata ni previene enfermedades, y no sustituye la valoración, el diagnóstico ni el tratamiento de un profesional de la salud. Tampoco sustituye al servicio de emergencias. En una emergencia, llame directamente al 911. No dependa únicamente de Pulso para recibir atención urgente. Las decisiones médicas, incluidas las dosis y los horarios de sus medicamentos, deben consultarse con su médico.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">4. Limitaciones del servicio</h4>
              <ul class="list-disc pl-5 space-y-1">
                <li>Los recordatorios y las alertas pueden retrasarse, no llegar o no mostrarse por causas ajenas al Equipo, por ejemplo: batería baja, modo de ahorro de energía, permisos denegados, falta de señal o de internet, o configuraciones del teléfono.</li>
                <li>Los datos de salud provienen de dispositivos y servicios de terceros (como relojes inteligentes) y pueden contener errores, tener retrasos o no estar disponibles. No deben usarse como única base para decisiones médicas.</li>
                <li>Las funciones de llamada y mensaje abren las aplicaciones del teléfono; la persona usuaria debe confirmar el envío o la llamada.</li>
                <li>Algunas funciones pueden estar en desarrollo, mostrar datos de ejemplo o cambiar sin previo aviso.</li>
              </ul>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">5. Requisitos y uso de la cuenta</h4>
              <ul class="list-disc pl-5 space-y-1">
                <li>Para usar Pulso debe contar con un dispositivo compatible y, para algunas funciones, con conexión a internet.</li>
                <li>La información que proporcione debe ser veraz y estar actualizada, en especial los datos de contacto de emergencia.</li>
                <li>Si usted es familiar, tutor o cuidador, declara contar con la autorización de la persona adulta mayor, o con la representación legal correspondiente, para registrar y manejar sus datos.</li>
                <li>Usted es responsable de resguardar su dispositivo y sus credenciales de acceso, y de las acciones realizadas desde su cuenta.</li>
              </ul>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">6. Personas autorizadas</h4>
              <p>
                Usted decide con quién compartir su información. Al autorizar a un familiar, tutor o profesional de la salud, acepta que podrá ver los datos que usted indique. Puede retirar esa autorización en cualquier momento. El Equipo no se hace responsable por el uso que las personas autorizadas hagan de la información que usted decidió compartir.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">7. Uso permitido y prohibido</h4>
              <p>Usted se compromete a usar Pulso de forma lícita y a no:</p>
              <ul class="list-disc pl-5 space-y-1">
                <li>Registrar datos de otra persona sin su autorización o sin la representación legal necesaria.</li>
                <li>Usar Pulso para enviar alertas falsas o para acosar a otras personas.</li>
                <li>Intentar acceder sin autorización a cuentas, datos o sistemas, ni alterar, copiar, descompilar o interferir con el funcionamiento de Pulso.</li>
                <li>Usar Pulso con fines comerciales sin autorización por escrito del Equipo.</li>
              </ul>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">8. Permisos del dispositivo</h4>
              <p>
                Pulso puede solicitar permisos como notificaciones, alarmas exactas, acceso a datos de salud de dispositivos vinculados y, de forma opcional, ubicación. Usted puede concederlos o retirarlos en cualquier momento desde los ajustes de su teléfono; sin ellos, algunas funciones, como los recordatorios o las alertas, pueden dejar de operar.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">9. Propiedad intelectual</h4>
              <p>
                El nombre, el logotipo, el diseño, el código y los contenidos de Pulso pertenecen al Equipo y/o a la UTZMG y están protegidos por la legislación aplicable. Se le otorga una licencia personal, limitada, revocable y no exclusiva para usar Pulso conforme a estos términos. Usted conserva la titularidad de sus datos personales.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">10. Privacidad</h4>
              <p>
                El tratamiento de sus datos personales, incluidos los datos sensibles de salud, se rige por el Aviso de Privacidad de Pulso, que forma parte de estos términos.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">11. Limitación de responsabilidad</h4>
              <p>En la medida permitida por la ley, el Equipo y la UTZMG no serán responsables por daños o perjuicios derivados de:</p>
              <ul class="list-disc pl-5 space-y-1">
                <li>El uso o la imposibilidad de usar Pulso.</li>
                <li>Retrasos, fallas o falta de recordatorios, alertas, llamadas o mensajes.</li>
                <li>Errores o inexactitudes en los datos de dispositivos o servicios de terceros.</li>
                <li>Decisiones médicas o de cuidado tomadas con base en la información de Pulso.</li>
                <li>Causas fuera de su control razonable, como fallas de internet, del dispositivo o de servicios de terceros.</li>
              </ul>
              <p class="mt-1">Nada de lo anterior limita derechos que la ley no permita limitar.</p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">12. Disponibilidad, suspensión y terminación</h4>
              <p>
                El Equipo puede modificar, suspender o descontinuar total o parcialmente Pulso, o restringir el acceso a quien incumpla estos términos, con la notificación que sea razonable. Usted puede dejar de usar Pulso y solicitar la eliminación de sus datos en cualquier momento conforme al Aviso de Privacidad.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">13. Cambios a los términos</h4>
              <p>
                El Equipo puede actualizar estos términos. Los cambios se notificarán dentro de la aplicación y de la plataforma web. Si continúa usando Pulso después de que entren en vigor, se entenderá que los acepta.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">14. Legislación y jurisdicción</h4>
              <p>
                Estos términos se rigen por las leyes aplicables en los Estados Unidos Mexicanos. Para su interpretación y cumplimiento, las partes se someten a los tribunales competentes del Estado de Jalisco, renunciando a cualquier otro fuero que pudiera corresponderles.
              </p>
            </div>

            <div>
              <h4 class="font-bold text-slate-900">15. Contacto</h4>
              <ul class="list-disc pl-5 space-y-1">
                <li><strong>Correo electrónico:</strong> contacto@pulso.com</li>
                <li><strong>Teléfono:</strong> 33 4981 5577</li>
                <li><strong>Domicilio:</strong> Carretera Santa Cruz-San Isidro Km. 4.5, 45640 Santa Cruz de las Flores, Jalisco.</li>
              </ul>
              <p class="text-xs text-slate-500 mt-2">Última actualización: 25 de noviembre de 2026</p>
            </div>
          </template>
        </div>

        <!-- Pie del Modal -->
        <div class="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
          <button
            type="button"
            @click="modalLegal = null"
            class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer"
          >
            Cerrar
          </button>
          <button
            type="button"
            @click="aceptarYCerrarModal"
            class="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            He leído y acepto
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

const router = useRouter();
const loading = ref(false);
const errorMsg = ref('');
const successMsg = ref('');
const modalLegal = ref(null); // 'privacidad' | 'terminos' | null

const form = reactive({
  nombre: '',
  rol: 'cuidador',
  email: '',
  telefono: '',
  password: '',
  passwordConfirm: '',
  aceptaTerminos: false
});

const emailValido = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email));

const telefonoValido = computed(() => /^\d{10,15}$/.test(form.telefono.replace(/\s+/g, '')));

const reglasPassword = computed(() => ({
  longitud: form.password.length >= 8,
  mayuscula: /[A-Z]/.test(form.password),
  minuscula: /[a-z]/.test(form.password),
  numero: /\d/.test(form.password)
}));

const passwordSegura = computed(() =>
  reglasPassword.value.longitud &&
  reglasPassword.value.mayuscula &&
  reglasPassword.value.minuscula &&
  reglasPassword.value.numero
);

const passwordsCoinciden = computed(() =>
  form.password.length > 0 && form.password === form.passwordConfirm
);

const formularioValido = computed(() =>
  form.nombre.trim().length >= 3 &&
  form.rol !== '' &&
  emailValido.value &&
  telefonoValido.value &&
  passwordSegura.value &&
  passwordsCoinciden.value &&
  form.aceptaTerminos === true
);

function abrirModalLegal(tipo) {
  modalLegal.value = tipo;
}

function aceptarYCerrarModal() {
  form.aceptaTerminos = true;
  modalLegal.value = null;
}

async function handleRegister() {
  errorMsg.value = '';
  successMsg.value = '';

  if (!formularioValido.value) {
    errorMsg.value = 'Completa todos los campos obligatorios y verifica los requisitos de la contraseña.';
    return;
  }

  loading.value = true;
  try {
    await api.post('/usuarios', {
      nombre: form.nombre.trim(),
      email: form.email.trim().toLowerCase(),
      rol: form.rol,
      telefono: form.telefono.replace(/\s+/g, ''),
      password: form.password,
      acepto_privacidad: true,
      fecha_aceptacion_legal: new Date().toISOString()
    });

    successMsg.value = 'Cuenta creada exitosamente. Redirigiendo al inicio de sesión...';
    setTimeout(() => {
      router.push('/login');
    }, 1500);
  } catch (err) {
    const data = err.response?.data;
    if (data?.errors) {
      const primerCampo = Object.keys(data.errors)[0];
      errorMsg.value = data.errors[primerCampo][0];
    } else {
      errorMsg.value =
        data?.mensaje ||
        data?.message ||
        'No se pudo completar el registro. Verifica tu conexión con el servidor.';
    }
  } finally {
    loading.value = false;
  }
}
</script>