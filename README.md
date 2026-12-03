# VitaNexo Frontend (`citas-frontend`)

Interfaz web clínica desarrollada con **Vue 3 (`<script setup>`)**, **Vite**, **Tailwind CSS**, **Axios**, **Vue Router**, **Lucide Icons** y **Chart.js**.

## Módulos por Rol
* **Paciente:** Mis citas, Agendar cita (con buscadores por especialidad y médico), Mi historia clínica e incapacidades, Mis recetas.
* **Médico:** Agenda médica (bloques >= 90 min), Mis citas, Historias clínicas (consulta, edición auditada, emisión de recetas e incapacidades).
* **Recepcionista:** Agenda médica, Citas (confirmar, cancelar, marcar *No asistió* y reagendar con preselección), Agendar cita (buscadores de paciente, especialidad y médico).
* **Farmacéutico:** **Dispensación** (entrega total/parcial y recetas médicas) y **Medicamentos e Inventario** (stock, alertas activas y reabastecimiento).
* **Administrador:** Dashboard gerencial con gráficas, Agendas, Citas (incluye cancelación masiva), Historias, Farmacia integral, Reportes, Auditoría del sistema y Gestión de usuarios.

## Instalación y Ejecución
```powershell
npm install
npm run dev
```
* **URL local:** `http://localhost:5173` (consume el backend en `http://localhost:8080/api` configurado en `src/services/api.js`).
* **Build de producción:** `npm run build`.
* **Cuentas Demo (modo desarrollo):** En la pantalla de login están disponibles botones rápidos para los 5 roles (`demo.admin`, `demo.medico`, `demo.recepcion`, `demo.farmacia`, `demo.paciente` — clave `Demo2026*`).
