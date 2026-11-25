# Bitácora de Desarrollo — Mi Gimnasio App

Este documento registra la evolución del proyecto, la versión base inicial, las decisiones técnicas y el histórico de cambios detallados día a día.

---

## 📌 Versión Base: v1.0.0 (Prototipo Inicial Monolítico)
* **Fecha de corte**: 26 de Octubre de 2026
* **Arquitectura**:
  - Archivo único monolítico en `src/app/index.tsx` (1,254 líneas) concentrando UI, estilos y estado.
  - Navegación simulada mediante estado local `activeNav` (`useState('Inicio')`).
  - Navegación duplicada con `NativeTabs` en `src/app/_layout.tsx` (rutas `index` y `explore`).
  - Almacenamiento no estructurado en `AsyncStorage` con llamadas dispersas y claves sueltas (`@user_name`, `@progress_days`, etc.).
  - Acceso directo sin autenticación (onboarding básico inmediato si no había datos).
  - Múltiples advertencias y fallos de TypeScript (`tsc --noEmit` con 15+ errores).

---

## 🚀 Versión Actual: v1.1.0 (Arquitectura Modular, Auth Local y Rediseño Dark Pro)
* **Fecha**: 17 de Noviembre de 2026
* **Resumen de Hitos**:
  1. **Capa de Dominio y Tipos (`src/types/auth.ts`)**:
     - Modelos tipados: `UserAccount`, `UserProfile`, `UserFitnessProgress`, `AuthSession`.
  2. **Motor de Persistencia Centralizado (`src/services/storage.ts`)**:
     - Gestión de usuarios y sesiones en `AsyncStorage`.
     - Funciones: `registerAccount`, `loginAccount`, `getCurrentUser`, `updateCurrentUserProfile`, `updateCurrentUserProgress`, `logoutAccount`, `clearAllGymStorage`.
  3. **Sistema de Autenticación Funcional (`src/app/auth.tsx`)**:
     - Inicio de sesión con validación de credenciales.
     - Registro guiado en 2 pasos: Credenciales (email/password) + Perfil antropométrico (nombre, edad, peso, altura, metas, avatar).
  4. **Enrutamiento Limpio con Expo Router (`src/app/_layout.tsx`)**:
     - Migración a `Stack` nativo con rutas `/`, `/auth` y modal `/qr-access`.
  5. **Rediseño Completo Estilo Dark Pro Fitness (Imagen 1)**:
     - Paleta Deep Midnight (`#0B111E`), Pizarra (`#121A2C`) y Verde Neón Menta (`#2EF07E`).
     - Eliminación total de fondos blancos deslumbrantes.
     - Contador interactivo de hidratación (+250ml/tap con persistencia).
     - Rutinas interactivas ("Press de banca", "Remo con mancuerna", "Press de hombros") con botón "Empezar/Hecho".
     - Cálculo calórico y macros dinámicos (Proteínas, Carbos, Grasas) ligados a peso y altura.
     - Credencial QR personalizada con datos del usuario activo.
     - Tipado estricto: **0 errores en `tsc --noEmit`**.

---

## 📋 Registro Detallado de Cambios (Changelog)

### [v1.3.0] — 2026-11-25 (Actualización UX/UI Dark Lime & Nuevas Funciones FitLife)

#### 1. Foto de Perfil, Galería y Cámara
- **Permisos de Cámara y Galería**: Solicitud controlada y limpia con `ImagePicker.requestCameraPermissionsAsync()` y `ImagePicker.requestMediaLibraryPermissionsAsync()`.
- **Selector de Acción Inmediato**: Al pulsar la foto de perfil en "Mi perfil", se abre un menú modal con tres opciones claras: "Tomar foto con la cámara", "Elegir de la galería" o "Cancelar". Se persiste la URI seleccionada directamente en `UserProfile.avatarUri` en `AsyncStorage`.

#### 2. Género y Ajustes Dinámicos
- **Selector de Género**: Inclusión de selector visual `'Hombre' | 'Mujer' | 'Otro'` en la tarjeta de datos personales del perfil, guardado en `UserProfile.gender`.
- **Cálculo Metabólico Dinámico**: Motor con fórmula de Mifflin-St Jeor que calcula automáticamente BMR, gasto calórico diario (TDEE), consumo de agua recomendado y división de macronutrientes adaptados al género, peso, altura, edad y objetivo físico del usuario.

#### 3. Composición Corporal (Músculo vs. Grasa)
- **Seguimiento Físico**: Nueva tarjeta en la pestaña de Perfil para monitorear Masa Muscular (`kg`), Grasa Corporal (`%`) y Enfoque físico (`'Músculo' | 'Grasa' | 'Recomposición'`).
- **Modal de Actualización y Persistencia**: Permite al usuario actualizar sus métricas corporales y guardarlas de forma persistente en `UserProfile.bodyComposition`.

#### 4. Selector de Objetivos Físicos (Sustitución de Ritmo Cardíaco)
- **3 Objetivos Clave**: Reemplazo de la sección de ritmo cardíaco por un selector de 3 opciones en Inicio:
  1. **Aumentar masa**
  2. **Adelgazar**
  3. **Ganar fuerza**
- **Persistencia y Adaptación**: Persistido en `UserProfile.fitnessGoal`, ajustando en tiempo real las metas calóricas y la recomendación visual en la cabecera.

#### 5. Nutrición, Receta Saludable y Comidas Propias
- **Fotografía Real de Desayuno**: Actualizada la imagen de la tarjeta de desayuno con una fotografía real en alta definición de un bowl saludable de avena, chía y frutos rojos.
- **Función "+ Agregar comida / receta propia"**: Modal interactivo para registrar alimentos personalizados (nombre, calorías, proteínas, carbohidratos, grasas, ingredientes y pasos).
- **Persistencia de Recetas**: Guardado en `UserAccount.customMeals` mediante `addCustomMeal()` en `AsyncStorage`, integrándose a la lista de comidas con su badge distintivo "Propia" y sumando dinámicamente al total de macros consumidos.

#### 6. Diseño Visual, Paleta Exacta y Responsividad
- **Paleta Estricta Dark Lime**: Fondo principal `#0A0E14`, tarjetas `#141A23`, bordes `#1C2430`, campos de entrada `#263040`, acento principal lima neón `#A3E635` / hover `#84CC16`, texto principal `#FFFFFF`, texto secundario `#94A3B8`, texto apagado `#64748B` y peligro `#EF4444`.
- **Diseño Adaptable**: Contenedor centrado con `maxWidth: 600` para pantallas grandes y tablets, distribución fluida `flexWrap: 'wrap'`, y espaciado inferior seguro para evitar que el teclado o la barra de pestañas tapen elementos interactivos.
- **Validación de Tipos**: Verificación estricta con TypeScript (`npx tsc --noEmit`), logrando **0 errores** en todo el proyecto.

---

### [v1.2.0] — 2026-11-18 (Refactorización y Nuevas Funcionalidades FitLife)

#### 1. Perfil y Seguridad
- **Fecha Dinámica de Registro**: En `src/services/storage.ts` se implementó `formatMemberSinceDate()` que captura automáticamente el mes y año exactos al momento del registro (o calcula a partir de `createdAt` si la cuenta ya existía). Se persiste en `AsyncStorage` dentro de `UserProfile.memberSince` y se muestra limpiamente bajo el nombre del usuario en el Perfil (`"Miembro desde [mes] de [año]"`).
- `src/utils/security.ts`: Implementado filtro de groserías `validateUserName()` que bloquea palabras altisonantes e insultos al crear o editar el perfil.
- Validación de contraseña segura `validatePassword()` en Login y Registro: exige mínimo 8 caracteres, al menos una letra y al menos un número o símbolo distintivo.
- Código QR dinámico real: codifica la información real del usuario (ID, Nombre, Plan de Membresía, Validez) e integra su foto de perfil en la cabecera de la credencial en `index.tsx` y `qr-access.tsx`.

#### 2. Pantalla de Inicio (Home)
- Simulación de aforo en tiempo real: `useEffect` con `setInterval` cada 6 segundos que oscila entre 45% y 75%, calculando dinámicamente el total de personas en base a una capacidad fija de 80 socios (`Math.round((porcentaje / 100) * 80)`), actualizando el texto ("Aforo alto", "Aforo moderado", "Poco concurrido") y tiñendo la tarjeta y anillo circular con tonos neón menta o ámbar reactivo.
- Campanita de notificaciones funcional: despliega un modal con avisos recientes (hidratación, racha de entrenamiento y estado de membresía).
- Registro de agua corregido: incremento limpio en bloques exactos de 250 ml (sin decimales extraños tipo `.3`) formateado a `X.X L / 2.5 L` con persistencia en `AsyncStorage`.
- Planes de Membresía funcionales: corregido el error del plan "Pro" automático; ahora se incluye un selector con los tres paquetes oficiales (**Básico**, **Intermedio** y **Pro**) que actualiza el perfil en tiempo real.

#### 3. Sección de Nutrición y Dietas
- Imágenes de comida real: actualizadas las fotos de desayuno (bowl de avena con frutos rojos), almuerzo (pechuga con quinoa y vegetales) y cena (filete de salmón grillado).
- Detalle de recetas en modal: al tocar cualquier comida se abre una vista con ingredientes, cantidades, pasos de preparación y botón de marcado.
- Contador nutricional dinámico: suma en tiempo real las calorías, proteínas y carbohidratos de las comidas completadas vs la meta diaria recomendada.

#### 4. Sección de Ejercicios y Rutinas
- Rutina de "Hoy": exactamente **5 ejercicios estructurados** con fotos, series, repeticiones y descanso.
- Botón "Empezar": abre una vista interactiva con **temporizador de serie / cuenta regresiva** (con controles Iniciar/Pausar/Reiniciar), instrucciones de técnica y botón para marcar completado.
- Botón "Calentar": despliega una rutina rápida de 5 minutos de movilidad articular desglosada paso a paso.
- Creador de ejercicios con persistencia: guarda permanentemente en `AsyncStorage` (`addCustomExercise`) y permite adjuntar una foto de referencia y descripción de técnica.
- Plan Semanal de 5 días: calendario visual estructurado de Lunes a Viernes con la distribución muscular por día.
- Finalización de sesión diaria con control de estado único y persistencia:
  - **Control de estado único**: Valida que la fecha actual (`lastCompletedWorkoutDate`) no coincida con el día de hoy antes de permitir sumar.
  - **Progreso semanal proporcional**: Incrementa en 1 la sesión semanal una sola vez por día y actualiza proporcionalmente la barra de progreso en Home y Perfil, evitando sumas duplicadas o infinitas.
  - **Persistencia en AsyncStorage**: Guarda de inmediato `daysCompleted`, `minutesTrained` y `lastCompletedWorkoutDate` en la cuenta de usuario; al reabrir la app, restaura el estado y marca los 5 ejercicios como completados.
  - **Reseteo visual del botón**: Transforma el botón a `"¡Entrenamiento completado!"` con estilo deshabilitado (`#121A2C`, borde `#2EF07E`, icono `check-decagram`) e indicador visual en la tarjeta de motivación de Home.

---

### [v1.1.0] — 2026-11-17

#### Añadido (Added)
- `src/types/auth.ts`: Definición de interfaces para cuentas, perfiles físicos, metas y progreso de entrenamiento.
- `src/services/storage.ts`: Servicio con manejo de excepciones para almacenar listas de usuarios y sesiones en `AsyncStorage`.
- `src/app/auth.tsx`: Pantalla de autenticación y registro en 2 fases con selector de foto vía `expo-image-picker`.
- Botón de incremento de agua (`+`) en tarjeta de inicio que suma 250 ml por pulsación y actualiza litros en tiempo real.
- Botón de "Cerrar Sesión" en la pestaña de Perfil con confirmación modal.

#### Modificado (Changed)
- `src/app/_layout.tsx`: Reemplazado `AppTabs` por `<Stack screenOptions={{ headerShown: false }}>` para soportar navegación fluida entre Login, Dashboard y Modal QR.
- `src/app/index.tsx`:
  - Conectado el ciclo de vida a `getCurrentUser()`: si no hay sesión activa, redirige automáticamente a `/auth`.
  - Rediseño visual al estilo oscuro "Dark Pro" (tarjetas `#121A2C`, bordes `#1D273C`, textos en `#7E8B9F` y acentos neón `#2EF07E`).
  - Sincronización de mutaciones de comidas, rutinas y datos personales directamente con el usuario activo en `AsyncStorage`.
- `src/app/qr-access.tsx`: Actualizado para mostrar el nombre y avatar real del socio logueado.

#### Corregido (Fixed)
- Resueltos todos los errores de TypeScript (`tsc --noEmit`) en `index.tsx`, `auth.tsx` y `app-tabs.web.tsx`.
- Eliminada la competencia de dos barras de navegación superpuestas.
