# 📋 TABLERO DE CONTROL Y SEGUIMIENTO DE TAREAS (TASK TRACKER)
### Proyecto: Fábrica de Agentes ARM para WhatsApp
> **Estado Actual:** Fase 1 en Progreso • Prototipo y Marco Listos • Siguiente Acción: Mystery Shopper Piloto

---

## 🚦 Leyenda de Estatus
- `[x]` **Terminada:** Verificada y validada.
- `[/]` **En Progreso:** Tarea activa del día.
- `[ ]` **Pendiente:** Siguiente en la cola de ejecución.

---

## 📌 FASE 1: Validación, Auditorías y Prototipado (Semana 1)
- [x] **T1.1 (Setup):** Inicializar arquitectura estándar del proyecto (`.agent/skills/`, `specs/`, `source/`, `temp/`).
- [x] **T1.2 (Skills Core):** Extraer e integrar 331 skills desde repositorio ECC para agentes determinísticos.
- [x] **T1.3 (Dossiers de Investigación):** Generar fichas de diagnóstico para Dental Anglo, Taller PIMA y Shukran Restaurante en `specs/investigacion/`.
- [x] **T1.4 (Demostrador Navegable):** Construir prototipo interactivo en `source/demo/index.html` con WhatsApp Simulator, orquestador multi-agente, telemetría JSON y CRM Kanban.
- [x] **T1.5 (Plan Maestro):** Redacción y persistencia del Plan Maestro en `specs/PLAN-MAESTRO-FABRICA-ARM.md`.
- [x] **T1.5b (Servidor Demostrador Local):** Despliegue de servidor HTTP en background en `http://localhost:3333` para pruebas y videos de prospección.
- [x] **T1.5c (Guía Práctica de Validación):** Creación de guiones exactos de Mystery Shopper, plantilla de diagnóstico y pitch Loom en `specs/GUIA-EJECUCION-VALIDACION.md`.
- [/] **T1.6 (Auditoría Mystery Shopper):** Enviar mensaje de prueba a Dental Anglo, Taller PIMA y Shukran Restaurante (guiones listos en `specs/GUIA-EJECUCION-VALIDACION.md`).
- [ ] **T1.7 (Video Loom Personalizado):** Grabar video de 90 segundos mostrando el simulador activo en `http://localhost:3333`.
- [ ] **T1.8 (Oferta de Diagnóstico Gratuito):** Contactar a los 3 dueños por WhatsApp para entregar el reporte de fuga de prospectos.

---

## 📌 FASE 2: Despliegue de los 3 Pilotos Reales (Semanas 2 y 3)
- [ ] **T2.1 (Configuración Meta Cloud API):** Creación de la App en Meta for Developers y registro de números de prueba/producción.
- [ ] **T2.2 (Implementación del Webhook):** Conexión segura con validación de HMAC SHA256 y endpoint idempotente en `source/webhook/`.
- [ ] **T2.3 (Base de Datos Aislada):** Esquema PostgreSQL / Supabase con tablas `tenants`, `conversations`, `leads`, `appointments` con RLS habilitado.
- [ ] **T2.4 (Sincronización Google Calendar):** Integración con Google Service Account para lectura y bloqueo de horarios disponibles.
- [ ] **T2.5 (Configuración de Prompts y RAG):** Carga de datos base (precios, horarios, ubicación) para los 3 clientes sin mezcla de contexto.
- [ ] **T2.6 (Pruebas E2E de Conversación):** Ejecutar 20 pruebas de estrés por cada negocio para validar que no haya alucinaciones ni citas empalmadas.
- [ ] **T2.7 (Go-Live con el Primer Cliente):** Puesta en marcha durante 48 horas en modo sombra (agente sugiere respuesta o contesta solo en horario nocturno).

---

## 📌 FASE 3: Estandarización y Escalado a 10 Clientes (Mes 2)
- [ ] **T3.1 (Estandarización de Plantilla de Nicho):** Congelar la plantilla `ARM-Dental` y `ARM-Automotriz` para despliegues en menos de 2 horas.
- [ ] **T3.2 (Prospección en Frío Sistemática):** Auditar 10 negocios por día en Google Maps de Puebla / México con anuncios activos en Meta Ads.
- [ ] **T3.3 (Alianza con Agencias Locales):** Presentar la Fábrica ARM a 3 agencias de marketing para implementar el bot en sus clientes con 20% de comisión recurrente.
- [ ] **T3.4 (Automatización del Onboarding):** Formulario Typeform / Tally donde el cliente nuevo carga su lista de servicios, precios y horarios sin llamadas de 2 horas.
- [ ] **T3.5 (Cierre de Clientes 4 a 10):** Lograr \$22,000 MXN en ingresos recurrentes mensuales (MRR).

---

## 📌 FASE 4: Consolidación hacia la Plataforma SaaS (Meses 3 a 6 - 50 Clientes)
- [ ] **T4.1 (Dashboard de Autoservicio):** Panel unificado en Next.js donde cada cliente ve sus conversaciones, citas y métricas de ROI.
- [ ] **T4.2 (Facturación Recurrente Automatizada):** Cobro automático mediante Stripe o Mercado Pago Suscripciones.
- [ ] **T4.3 (Monitor de Salud y Calidad de Agentes):** Alertas por Telegram si un webhook de Meta falla o si el token de un cliente expira.
- [ ] **T4.4 (Llegada a 50 Clientes Activos):** Consolidación de \$110,000 MXN en MRR y transición a SaaS vertical independiente.

---

## 📝 REGISTRO DE TRABAJO DIARIO (LOGBOOK)
* **2026-11-04 (Sesión 2):** Perfeccionamiento del motor conversacional en `source/demo/index.html`. Corrección de asignación de servicio único ("escaner" -> solo "Diagnóstico por Escáner"), motor de reagendamiento contextual inteligente (actualización de hora a 10:00 AM en agenda y Kanban), e integración de cotizador RAG con tarifas ficticias detalladas ($450 MXN escáner bonificable, servicios de frenos y afinación). Validación automatizada E2E con CDP.
* **2026-11-04 (Sesión 1):** Inicialización del repositorio, instalación de 331 skills desde ECC, redacción de dossiers de investigación y creación del prototipo interactivo `source/demo/index.html`. Persistencia del Plan Maestro y arquitectura de agentes.
