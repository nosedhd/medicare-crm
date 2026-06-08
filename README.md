# MediCare CRM
### Sistema Inteligente de Gestión de Pacientes y Citas Médicas

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38BDF8?style=flat-square&logo=tailwindcss)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite)
![n8n](https://img.shields.io/badge/n8n-AI%20Agent-orange?style=flat-square)

> Trabajo Final — Fundamentos de Sistemas de Información
> Universidad de Antioquia | Profesor: Diego José Luis Botia V
> Fecha de entrega: 8 de Junio de 2026

---

## Descripción

MediCare CRM es un prototipo funcional de sistema CRM inteligente para clínicas médicas, desarrollado bajo el enfoque **Spec Driven Development (SDD)** con soporte de herramientas de **Inteligencia Artificial generativa**.

El sistema resuelve la problemática de gestión manual de citas, duplicidad de registros y ausencia de historial clínico centralizado en la Clínica MediCare S.A.S. de Medellín, Colombia.

---

## Funcionalidades

| Módulo | Descripción |
|--------|-------------|
| **Pacientes** | CRUD completo, búsqueda por nombre/documento, perfil individual |
| **Citas** | Calendario interactivo, validación de solapamiento, estados con badges |
| **Historial Clínico** | Registro cronológico de diagnósticos, recetas y notas por paciente |
| **Dashboard KPIs** | Métricas en tiempo real, gráfica de citas por día (Recharts) |
| **Chatbot IA** | Orientación médica con agente n8n + GPT, memoria conversacional |

---

## Stack Tecnológico

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes
- **Base de datos:** SQLite (better-sqlite3) — local, sin configuración extra
- **Gráficas:** Recharts
- **Agente IA:** n8n Cloud + OpenAI GPT
- **IDE:** Google Antigravity (desarrollo asistido por IA)

---

## Instalación y Despliegue

### Prerrequisitos
- Node.js 18 o superior
- npm o yarn

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/medicare-crm.git
cd medicare-crm

# 2. Instalar dependencias
npm install

# 3. Inicializar la base de datos con datos de prueba
npm run db:seed

# 4. Iniciar el servidor de desarrollo
npm run dev
```

El sistema estará disponible en **http://localhost:3000**

### Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# URL del webhook de n8n para el chatbot
N8N_WEBHOOK_URL=https://tu-dominio.app.n8n.cloud/webhook/tu-id
PORT=3000
```

---

## Estructura del Proyecto

```
medicare-crm/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Dashboard KPIs
│   │   ├── pacientes/page.tsx    # Listado de pacientes
│   │   ├── citas/page.tsx        # Agenda de citas
│   │   ├── historial/[id]/       # Historial clínico
│   │   └── api/                  # Endpoints REST
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── ChatBot.tsx
│   │   ├── KpiCard.tsx
│   │   └── CitasCalendar.tsx
│   └── lib/
│       └── db.ts                 # Configuración SQLite
├── database/
│   ├── schema.sql                # Esquema de la BD
│   └── seed.ts                   # Datos de prueba
└── README.md
```

---

## Modelo de Base de Datos

```sql
pacientes    (id, nombre, documento UNIQUE, email, telefono, fecha_nacimiento, genero)
medicos      (id, nombre, especialidad, email, horario_inicio, horario_fin, activo)
citas        (id, paciente_id FK, medico_id FK, fecha, hora, motivo, tipo, estado)
historial    (id, cita_id FK, paciente_id FK, diagnostico, receta, notas, examenes)
usuarios     (id, email, password_hash, rol)
```

---

## Configuración del Agente de IA (n8n)

Arquitectura del chatbot:

```
Frontend → POST /api/chat → n8n Webhook → AI Agent (GPT + Memory) → Respond to Webhook → Frontend
```

System Prompt del agente:

```
Eres un asistente médico virtual de la Clínica MediCare. Tu función es orientar
al paciente sobre sus síntomas y ayudarle a identificar qué especialista necesita
consultar. NUNCA diagnostiques enfermedades ni prescribas medicamentos. Responde
en español de forma empática y clara. Incluye siempre el disclaimer médico.
```

---

## Datos de Prueba

- **5 médicos** (cardiología, pediatría, medicina general, dermatología, neurología)
- **20 pacientes** con datos realistas
- **30 citas** del mes actual en diferentes estados
- **15 entradas** de historial clínico

```bash
npm run db:seed
```

---

## Casos de Prueba

| Caso | Acción | Resultado Esperado |
|------|--------|--------------------|
| Registro duplicado | Crear paciente con documento existente | Error: "Paciente ya registrado" |
| Solapamiento de citas | Agendar en horario ocupado | Error: "Horario no disponible" |
| Chatbot vacío | Enviar mensaje vacío | Error: "El mensaje no puede estar vacío" |
| KPIs con filtro | Filtrar por fecha en dashboard | Métricas actualizadas en tiempo real |
| Historial nuevo | Registrar diagnóstico | Entrada guardada cronológicamente |

---

## Metodología — Spec Driven Development

12 SPECs construidas antes del desarrollo:

- **3 Business Specs** — objetivos, KPIs y reglas de negocio
- **4 Functional Specs** — casos de uso e historias de usuario
- **3 Technical Specs** — arquitectura, BD y endpoints API
- **2 AI Specs** — agente de IA y desarrollo asistido

---

## Uso de Inteligencia Artificial

1. **Generación de código** — Google Antigravity con protocolo de 6 fases
2. **Generación de interfaces** — prompts estructurados para UI/UX
3. **Chatbot inteligente** — n8n + GPT con memoria conversacional
4. **Automatización** — workflow n8n para procesamiento de mensajes
5. **Generación de SPECs** — Claude AI para redacción técnica

---

## Consideraciones Éticas

- Privacidad: datos tratados conforme a Ley 1581/2012 (Habeas Data)
- IA responsable: disclaimer médico en cada respuesta del chatbot
- Seguridad: validación de entradas en todos los formularios
- Transparencia: indicador visual cuando la respuesta es generada por IA

---

## Autor

Estudiante: José Luis Cruz Suárez 

Ingeniería de Sistemas Universidad de Antioquia

Curso: Fundamentos de Sistemas de Información

Profesor: Diego José Luis Botia V

---

## Licencia

Este proyecto está bajo la licencia MIT.
```
MIT License

Copyright (c) 2026 - Universidad de Antioquia

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```