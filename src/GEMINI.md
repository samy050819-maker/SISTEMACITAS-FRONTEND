# MediCitas Frontend — Reglas de Diseño UI/UX e Integración

## 1. Stack y Restricciones
- **Framework:** Vue 3 (`<script setup>` Composition API) + Vue Router 4 + Vite + Tailwind CSS 3.4 + Axios + Chart.js 4.4.
- **Idioma de la interfaz:** Español clínico claro y humano. Evitar jerga técnica en textos visibles para el usuario (no mostrar nombres de tablas `TBL_*`, paquetes `PKG_*`, cursores `SYS_REFCURSOR` ni códigos `HU01..HU10` en títulos o subtítulos).
- **Contratos API intactos:** No modificar rutas, payloads ni nombres de campos consumidos por `src/services/api.js` (`http://localhost:8080/api`) salvo solicitud explícita.

## 2. Sistema Visual (Clínico Moderno — No Genérico)
- **Iconografía:** Prohibido usar emojis (`📅`, `🩺`, `💊`, `⚠️`, `✅`, `🔄`, etc.) como iconos de navegación, botones, KPIs o alertas. Usar iconos vectoriales SVG consistentes (p. ej. `lucide-vue-next` o componentes SVG uniformes de `1.5px`–`1.75px` de trazo).
- **Tipografía:** `Figtree` para títulos/encabezados y `Noto Sans` para cuerpo y formularios; usar `tabular-nums` / fuente monoespaciada discreta solo para códigos, documentos, horas y montos.
- **Paleta y Contraste (WCAG AA >= 4.5:1):**
  - Primario clínico: Teal médico (`#0F766E` / `#0D9488`, texto blanco sobre primario con contraste >= 4.5:1).
  - Superficies: Fondo general `#F8FAFC` / `#F4F7F9`, tarjetas `#FFFFFF` con borde sutil `#E2E8F0` y jerarquía limpia (evitar gradientes pesados repetidos en cada cabecera de tarjeta).
- **Layout:** AppShell con navegación lateral (sidebar colapsable en escritorio + drawer móvil) agrupada por dominio clínico, y barra superior compacta con contexto de ruta y sesión.

## 3. Roles del Sistema (RBAC UI)
Renderizar navegación, vistas y acciones estrictamente según `userRole`:
- `PACIENTE` (101): Agendar cita, Mis citas, Mi historia clínica e incapacidades, Mis recetas.
- `MEDICO` (102): Citas, Mis agendas, Historias clínicas e incapacidades, Recetas.
- `FARMACEUTICO` (103): Farmacia (dispensación, inventario y alertas de stock).
- `RECEPCIONISTA` (105): Agendar cita, Gestión de citas, Agendas médicas.
- `ADMINISTRADOR` (104): Acceso completo incluyendo Reportes, Auditoría y Administración de usuarios.

## 4. Semántica de Estados (`TBL_PARAMETROS`)
Mantener colores e iconos consistentes en badges/chips (nunca depender solo del color; incluir texto claro):
- **Citas:** `501 Programada` (sky/azul), `502 Confirmada` (indigo/teal), `503 Atendida` (emerald/verde), `504 Cancelada` (rose/rojo), `505 No asistió` (amber/ámbar).
- **Agendas:** `401 Disponible` (emerald), `402 Ocupada` (sky), `403 Cancelada` (rose), `404 Vencida` (slate).
- **Recetas:** `601 Emitida` (sky), `602 Dispensada parcial` (amber), `603 Dispensada` (emerald), `604 Anulada` (rose).
- **Usuarios:** `201 Activo` (emerald), `202 Inactivo` (amber), `203 Bloqueado` (rose).

## 5. Manejo de Errores Oracle y UX de Formularios
- Mostrar errores del backend (`{ codigoOracle, mensaje }`) mediante notificaciones claras y accionables; el código `ORA-<codigoOracle>` debe mostrarse como referencia secundaria discreta para soporte, sin asustar al paciente.
- Todas las vistas deben contar con estados de carga (`skeleton` o spinner accesible), estados vacíos útiles con acción sugerida, focos visibles (`focus-visible`) y respeto a `prefers-reduced-motion`.
