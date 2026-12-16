# ANEXO DE CUMPLIMIENTO REGULATORIO Y POLÍTICAS DE PLATAFORMA

## Fábrica de Agentes ARM para WhatsApp

---

## 1. Políticas Oficiales de Meta (WhatsApp Business Platform)

Para evitar bloqueos o degradación de la cuenta de WhatsApp Business (WABA), la Fábrica ARM opera bajo estricto apego a las directrices de Meta:

### 1.1 Ventana de Servicio al Cliente (Ventana de 24 Horas)
* Cuando un usuario envía un mensaje entrante al negocio, se abre una **ventana de conversación de servicio de 24 horas**.
* Durante esta ventana, el bot y los agentes pueden enviar mensajes de texto libre, interactivos y multimedia sin necesidad de plantillas pre-aprobadas.
* Una vez transcurridas las 24 horas desde el último mensaje del cliente, la ventana se cierra. Queda estrictamente prohibido enviar mensajes libres.
* Para reanudar el contacto tras 24 horas, es obligatorio utilizar una **Plantilla de Mensaje (Template)** previamente aprobada por Meta (ej. recordatorio de cita).

### 1.2 Plantillas Pre-Aprobadas para Mensajes Iniciados por el Negocio
* Los mensajes proactivos (recordatorios de cita 24h/2h, avisos de vehículo listo, reactivación semestral) deben registrarse y aprobarse previamente en la consola de Meta bajo categorías autorizadas (`UTILITY` o `MARKETING`).
* Prohibido camuflar mensajes publicitarios o promocionales dentro de plantillas categorizadas como de utilidad.

### 1.3 Consentimiento Previo del Usuario (Opt-in)
* El negocio solo puede enviar mensajes salientes a usuarios que hayan otorgado su consentimiento explícito previo (Opt-in) para ser contactados por WhatsApp.
* El Opt-in puede recopilarse a través de formularios web, al agendar físicamente en el local o cuando el cliente inicia voluntariamente la conversación por WhatsApp.

### 1.4 Calidad del Número y Quality Rating
* Meta asigna una calificación de calidad al número telefónico (`HIGH`, `MEDIUM`, `LOW`).
* Si los usuarios bloquean o reportan el número como spam por respuestas irrelevantes o agresivas, la calificación cae a `LOW` y se reduce el límite diario de mensajes.
* La Fábrica ARM previene reportes de spam manteniendo respuestas breves, contextuales y ofreciendo la opción inmediata de detener mensajes escribiendo "SALIR" o "BAJA".

### 1.5 Aislamiento de Números: Una App + Un Número por Tenant
* Cada cliente/empresa atendida cuenta con su propio número oficial verificado en Meta Cloud API y su identificador WABA exclusivo.
* Está terminantemente prohibido utilizar un único número compartido para representar a varios clientes o clínicas diferentes.

---

## 2. Marco Normativo de Protección de Datos (LFPDPPP - México)

El tratamiento de datos recabados en los flujos conversacionales cumple con la **Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)**:

### 2.1 Aviso de Privacidad Integral y Simplificado
* Todo tenant debe contar con un Aviso de Privacidad visible y accesible.
* En el primer intercambio con un nuevo prospecto en WhatsApp, el bot incluye una leyenda simplificada:  
  > *"Al continuar esta conversación, aceptas nuestro Aviso de Privacidad disponible en [URL_AVISO_PRIVACIDAD]."*

### 2.2 Tratamiento de Datos Personales Sensibles (Nicho Odontológico)
* **Principio Legal:** El motivo de consulta médica/dental, síntomas de dolor, antecedentes de salud o medicamentos consumidos son considerados **Datos Personales Sensibles** conforme a la LFPDPPP.
* **Consentimiento Expreso:** El agente calificador solicita confirmación expresa del paciente antes de registrar síntomas clínicos en el expediente:  
  > *"Para brindarle una atención adecuada y preparar al especialista, ¿autoriza registrar brevemente su síntoma en nuestro expediente confidencial?"*
* **Finalidad Exclusiva:** Los datos clínicos recopilados se utilizan únicamente para la preparación de la cita médica y jamás se transfieren a terceros con fines publicitarios.

### 2.3 Derechos ARCO, Retención y Supresión de Datos
* **Retención Mínima:** Los datos de leads no convertidos se depuran automáticamente a los 180 días.
* **Borrado a Petición del Titular:** Si un usuario escribe solicitando la eliminación de sus datos ("eliminar mis datos", "borrar registro"), el bot registra la solicitud de Derecho de Cancelación/Oposición y marca el registro para supresión inmediata en Supabase.

---

## 3. Modelo Comercial y Estructura de Facturación de Meta API

### 3.1 Política de Consumo de la Meta Cloud API
* Meta factura las conversaciones de WhatsApp en función de su categoría (`Service`, `Utility`, `Marketing`, `Authentication`).
* Las primeras 1,000 conversaciones de servicio (iniciadas por el usuario) al mes son sin costo por parte de Meta.

### 3.2 Recomendación para la Fábrica de Agentes ARM
* **Recomendación Operativa:** **El cliente/tenant paga directamente su consumo de Meta API.**
  * La cuenta de Meta Business Manager y la tarjeta de crédito asociada a la facturación de Meta deben pertenecer al cliente final o registrarse a su nombre.
  * El consumo de WhatsApp se itemiza de forma totalmente independiente del honorario recurrente mensual (*retainer*) por el mantenimiento de los agentes ARM.
* **Estado:** **[DECISIÓN PENDIENTE DEL DUEÑO]**  
  *(El fundador/dueño de la Fábrica ARM debe definir antes del lanzamiento de la Fase 2 si el cliente paga directamente con su tarjeta en Meta Business Manager, o si la Fábrica absorbe el consumo e incluye una bolsa fija de conversaciones dentro de la cuota mensual).*
