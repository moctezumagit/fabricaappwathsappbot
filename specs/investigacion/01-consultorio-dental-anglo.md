# Dossier de Investigación y Diagnóstico: Clínica Dental Anglo

## 1. Perfil del Negocio
- **Razón Social / Nombre Comercial:** Clínica Dental Anglo
- **Giro:** Salud y Servicios Odontológicos (Odontología integral, Ortodoncia, Limpiezas, Endodoncia, Estética dental)
- **Ubicación:** Izúcar de Matamoros, Puebla, México (Calle Emiliano Zapata No. 2 / Carretera Internacional a Oaxaca)
- **Canales Digitales:** 
  - Facebook: [Dental Anglo](https://www.facebook.com/DentalAnglo/)
  - Google Maps: [Ficha de Google Maps](https://maps.app.goo.gl/SuTHVRHhJKdb7xdh8)

---

## 2. Radiografía de Fuga de Prospectos (Dolores Críticos Detectados)
1. **Atención Nocturna y Fines de Semana Inexistente:** Los dolores de muelas y emergencias dentales surgen frecuentemente por la noche o domingo. Si el WhatsApp no responde en 5 minutos, el paciente busca la siguiente clínica en Google Maps.
2. **Pregunta Eterna "¿Cuánto Cuesta la Limpieza / Extracción?":** El personal humano tarda horas en contestar y cuando lo hace responde con un genérico "depende de la valoración". El prospecto se enfría.
3. **Ausentismo (No-Shows) a Citas:** Tasa de inasistencia del 25-35% porque las secretarias olvidan enviar recordatorios automatizados 24h y 2h antes con confirmación interactiva.
4. **Secretaria Saturada:** El personal en recepción atiende al paciente en el sillón, cobra, desinfecta y no puede responder 20 mensajes de WhatsApp simultáneos.
5. **Cero Seguimiento Post-Tratamiento:** No hay reactivación de pacientes para limpiezas semestrales ni seguimiento a cotizaciones de ortodoncia no cerradas.
6. **Miedo al Dentista y Objeción de Precio:** Falta de un calificador empático que filtre si es urgencia, limpieza o tratamiento mayor, ofreciendo claridad en financiamiento o pagos con tarjeta.

---

## 3. Oportunidades Desatendidas de Alta Conversión
1. **Triaje de Urgencia Dental Automatizado:** Clasificación inmediata (Dolor agudo vs. Limpieza preventiva vs. Estética) con pre-agenda prioritaria.
2. **Agendamiento y Confirmación en Calendario:** Sincronización directa con Google Calendar de cada odontólogo.
3. **Campaña de Reactivación Semestral:** Disparo automatizado a pacientes que tienen más de 6 meses sin profilaxis.
4. **Calculadora Orientativa de Presupuesto:** Rango de precios transparente condicionado a diagnóstico clínico.
5. **Envío de Instrucciones Pre y Post-Operatorias:** Mensajes automáticos con cuidados post-extracción o blanqueamiento para fidelizar.
6. **Captura y Registro en CRM Dental:** Nombre, teléfono, motivo de consulta, seguro o método de pago guardados automáticamente.

---

## 4. Arquitectura de Agentes para Dental Anglo
- **Coordinador:** Identifica el tipo de consulta (Cita nueva, Urgencia, Paciente existente, Duda de precio/ubicación).
- **Agente Calificador Clínico:** Pregunta zona del malestar, tiempo del síntoma y disponibilidad de horario.
- **Agente Agendador:** Consulta espacios libres en la agenda del sillón dental y bloquea la cita.
- **Aislamiento de Datos:** Credenciales de WhatsApp Cloud API, ID de Google Calendar e historial encriptados en schema exclusivo `tenant_dental_anglo`.

