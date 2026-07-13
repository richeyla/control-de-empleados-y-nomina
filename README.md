# Control de Empleados y Nómina

Sistema de recursos humanos para gestionar empleados, asistencia diaria y el procesamiento de nóminas, con un dashboard que resume el costo laboral y la distribución del equipo por departamento.

## Funcionalidades

- Autenticación de usuarios con JWT
- Gestión de empleados (datos personales, puesto, departamento, salario base)
- Registro de asistencia diaria (presente, ausente, licencia, vacaciones)
- Generación y seguimiento de nóminas por período
- Dashboard con costo laboral mensual, distribución por departamento y nóminas pendientes
- Búsqueda global y notificaciones desde la barra superior
- Modo claro / oscuro

## Tecnologías

**Backend:** Node.js, Express, MySQL (mysql2), JWT, bcrypt
**Frontend:** React, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons

## Estructura del proyecto

```
backend/    API REST (Express + MySQL)
frontend/   Interfaz de usuario (React + Vite)
```

## Instalación y ejecución local

### Requisitos

- Node.js 18+
- MySQL (por ejemplo, vía XAMPP)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # completa tus propias credenciales de MySQL
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

## Cuenta de prueba

- **Correo:** demo@nomina.test
- **Contraseña:** demo2026
