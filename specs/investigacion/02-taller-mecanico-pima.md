# Dossier de Investigación y Diagnóstico: Centro de Diagnóstico Automotriz PIMA

## 1. Perfil del Negocio
- **Razón Social / Nombre Comercial:** Centro de Diagnóstico Automotriz PIMA
- **Giro:** Taller Mecánico Especializado, Diagnóstico Computarizado, Afinación, Frenos, Suspensión, Fallas de Motor
- **Ubicación:** Región Puebla / Izúcar de Matamoros, México
- **Canales Digitales:**
  - Facebook: [Página Oficial PIMA](https://www.facebook.com/p/Centro-de-Diagn%C3%B3stico-Automotriz-PIMA-100063529452718/)
  - Google Maps: [Ficha en Google Maps](https://maps.app.goo.gl/aEjPqprUgfL7fwR89)

---

## 2. Radiografía de Fuga de Prospectos (Dolores Críticos Detectados)
1. **Llamadas y Mensajes Ignorados Durante Horas de Taller:** Los mecánicos tienen las manos llenas de grasa y ruido constante. El teléfono suena y nadie responde; el cliente con testigo de "Check Engine" busca otro taller.
2. **Consultas Técnicas Ambiguas:** El cliente dice "mi carro hace un ruido raro abajo". Sin un triaje estructurado, se pierde tiempo en mensajes de ida y vuelta.
3. **Falta de Seguimiento a Presupuestos de Refacciones:** Se envía la cotización de piezas y mano de obra, el cliente no contesta y nunca se le vuelve a contactar.
4. **Desconfianza Generalizada en el Gremio Automotriz:** Clientes con miedo a sobrecobros o piezas fantasma que necesitan respuestas profesionales y un proceso claro de recepción.
5. **Colapso de Autos en Espera por Falta de Citas:** Llegan 8 autos a la misma hora el sábado por la mañana porque no hay sistema de citas escalonadas.
6. **Pérdida de Clientes de Mantenimiento Periódico:** No hay recordatorio de cambio de aceite a los 5,000 km ni aviso de verificación vehicular.

---

## 3. Oportunidades Desatendidas de Alta Conversión
1. **Agente de Triaje Vehicular Rápido:** Pregunta Año, Marca, Modelo, Kilometraje aproximado y Síntoma en 3 pasos interactivos.
2. **Cita Automatizada de Diagnóstico con Scanner:** Venta del servicio de escaneo y revisión de puntos de seguridad como gancho de entrada.
3. **Seguimiento Automatizado de Estatus del Auto:** Notificaciones por WhatsApp: *"Tu vehículo está en fase de desarme / refacciones recibidas / listo para entrega"*.
4. **Alerta de Mantenimiento Preventivo Recurrente:** Mensaje 4 meses después para afinación o rotación de neumáticos.
5. **Pasarela de Aprobación de Presupuesto:** Envío de detalle y botón de aprobación para iniciar reparación.
6. **Calificación de Oportunidades en CRM:** Segmentación de flotillas vs. particulares con ticket promedio proyectado.

---

## 4. Arquitectura de Agentes para Taller PIMA
- **Coordinador:** Discrimina entre (1) Auto descompuesto/Emergencia, (2) Mantenimiento preventivo, (3) Estatus de auto en taller.
- **Agente Calificador Automotriz:** Recopila ficha técnica del auto (VIN o Marca/Modelo/Año) y categoriza urgencia de rampa.
- **Agente Agendador de Rampas:** Distribuye los ingresos en bloques de 45 minutos para evitar cuellos de botella en la recepción física.
- **Aislamiento de Datos:** Base de datos independiente `tenant_taller_pima`, sin cruce de proveedores ni bases de datos de clientes con otros talleres.

