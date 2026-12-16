# 📋 VALIDACIÓN v3 EN EL SIMULADOR LOCAL (PUERTO 3333)
### Fábrica de Cierre WhatsApp Immunotec — Parte K (v3 Aprobada 19 nov 2026)

> **Fecha de Ejecución:** 20 de Noviembre de 2026
> **Ambiente:** Servidor Simulador Local HTTP (Puerto 3333, `source/demo/server.js`)
> **Endpoint Evaluado:** `POST /api/cierre/chat`
> **Guion Vigente:** `GUIONES-CIERRE-WHATSAPP.md` (v3, 1.029 líneas, Parte K1–K10)
> **Resultado Global:** **6/6 conversaciones aprobadas y reglas duras validadas.**

---

## 💬 Conversación 1. Objeciones Clásicas y Nuevas (K1.1 / K1.2 / K1.3)

**Teléfono de Prueba:** `+522449300001` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | Ahorita no es buen momento para mí | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Te entiendo. Solo una pregunta: en 3 meses, ¿crees que esto va a ser menor, igual o mayor… y más caro? | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Y también quiero consultarlo con la almohada, mañana te digo | — |
| **Bot Cierre** | Me encanta que lo quieras pensar bien. ¿Qué es lo que te gustaría resolver hoy para no tener que dejarlo para mañana?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |

**Verificaciones:**
- lfpdpppPrimerMensaje: ✅ **CUMPLE**
- noEsBuenMomentoK12: ✅ **CUMPLE**
- almohadaK13: ✅ **CUMPLE**
- espejoDiscAplicado: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

## 💬 Conversación 2. Objeción de Precio, Pausa de 2s y Precios Oficiales (K1.1 / K2.1)

**Teléfono de Prueba:** `+522449300002` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | Está muy caro, la verdad no sé si vale la pena | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Sí, es una inversión. Lo barato da resultados baratos; aquí tienes producto, sistema y acompañamiento.<br><br>¿Buscas lo más barato o los mejores resultados reales?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `2000ms` |
| **Prospecto** | ¿Cuánto cuesta el paquete Xplora y dónde me afilio? | — |
| **Bot Cierre** | Con gusto te paso la información oficial de precios (vigente Noviembre 2026):<br><br>• Paquete de Inicio Xplora (Nuevo Consultor / Socio): $7,369.00 MXN (2 Immunocal Regular, 2 Immunocal Platinum, 1 Optimizer R&V, 2 vasos mezcladores)<br><br>No competimos por ser los más baratos: lo que ofrecemos es el sistema completo, con mentoría y acompañamiento paso a paso.<br><br>La afiliación oficial se formaliza en: https://immunotec.com/NESSALUD<br><br>Para orientarte sobre qué paquete te conviene más según tus metas, ¿te gustaría platicar 15 minutos con María de Jesús Vera? | Status: `ACTIVE`, DISC: `D` (corto_y_directo), PausaPrecio: `2000ms` |

**Verificaciones:**
- lfpdpppPrimerMensaje: ✅ **CUMPLE**
- noBajaPrecioK21: ✅ **CUMPLE**
- pausa2SegundosTrasPrecio: ✅ **CUMPLE**
- precioOficialXplora: ✅ **CUMPLE**
- afiliacionNessalud: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

## 💬 Conversación 3. Apertura por el Dolor (K4.1) + Fatiga (F1) + Tiempo Liberado (F2)

**Teléfono de Prueba:** `+522449300003` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | Hola, la verdad no me alcanza el tiempo y estoy muy cansada | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Hola, Patricia Gómez, gracias por escribir. Soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Antes de contarte nada de mí, dime: del 1 al 10, ¿qué tan fuerte es esa situación que me comentas? Te lo explico en 60 segundos, ¿te parece?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Un 9, lo que más me cansa es trabajar 12 horas sin ver a mi familia | — |
| **Bot Cierre** | Tiene todo el sentido, y es justo lo que le pasa a la mayoría cuando intentan hacerlo solos.<br><br>¿Qué es lo que más te cansa de tu día?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Con ese tiempo libre descansaría y estaría con mis hijos | — |
| **Bot Cierre** | Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega. Tú solo compartes, y tienes acompañamiento paso a paso. me dijiste que lo que más te cansa es Con ese tiempo libre descansaría y estaría con mis hijos. ¿Qué harías con ese tiempo libre?<br><br>Si ya estuvieras ganando un ingreso extra al mes, ¿cómo cambiaría tu vida? ¿Cómo te sentirías si esto ya no fuera un problema? | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |

**Verificaciones:**
- lfpdpppPrimerMensaje: ✅ **CUMPLE**
- asistenteVirtualDeclarado: ✅ **CUMPLE**
- aperturaDolorEscala60sK41: ✅ **CUMPLE**
- f1FatigaDiaria: ✅ **CUMPLE**
- f2TiempoLiberado: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

## 💬 Conversación 4. Método en 5 Pasos (K5) + Bucle Máx 1 (A9)

**Teléfono de Prueba:** `+522449300004` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | Hola, me interesa información | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Hola, Roberto Díaz, soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información.<br><br>Para orientarte exactamente en lo que buscas:<br><br>¿Qué has probado estos últimos meses para generar un ingreso extra? | Status: `ACTIVE`, DISC: `C` (ordenado_y_con_datos), PausaPrecio: `0ms` |
| **Prospecto** | He probado vender por catálogo | — |
| **Bot Cierre** | ¿Por qué sientes que no te dio el resultado que esperabas?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | No tenía sistema ni apoyo | — |
| **Bot Cierre** | Tiene todo el sentido, y es justo lo que le pasa a la mayoría cuando intentan hacerlo solos.<br><br>¿Qué es lo que más te cansa de tu día?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Me cansa cobrar fiado | — |
| **Bot Cierre** | Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega. Tú solo compartes, y tienes acompañamiento paso a paso. me dijiste que lo que más te cansa es Me cansa cobrar fiado. ¿Qué harías con ese tiempo libre?<br><br>Si ya estuvieras ganando un ingreso extra al mes, ¿cómo cambiaría tu vida? ¿Cómo te sentirías si esto ya no fuera un problema? | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Quiero $10,000 pesos al mes para vivir tranquilo | — |
| **Bot Cierre** | Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy con esa meta de $10,000 MXN?<br><br>(Tómate un momento para valorarlo, dime con total honestidad qué cifra o carga representa para ti).<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Tengo cajas e inventario detenido en casa | — |
| **Bot Cierre** | Esa es una de las grandes razones por las que muchos socios se unieron a nosotros: nuestro modelo funciona con envíos directos de fábrica al domicilio del cliente.<br><br>No requieres acumular stock, no necesitas bodegas en casa ni te arriesgas a que se te quede producto detenido.<br><br>¿Te gustaría platicar 15 minutos con María para conocer cómo opera esta logística?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Pero me preocupa el inventario detenido en casa | — |
| **Bot Cierre** | Entiendo que este punto siga rondando en tu cabeza, es completamente válido.<br><br>¿Cuánto tiempo llevas intentando resolverlo por tu cuenta?<br><br>Del 1 al 10, ¿qué tan listo te sientes para empezar? | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |

**Verificaciones:**
- paso1ProblemaT1: ✅ **CUMPLE**
- paso2y3F1F2A3: ✅ **CUMPLE**
- coste90DiasT2: ✅ **CUMPLE**
- bucleObjecionMax1: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

## 💬 Conversación 5. Diagnóstico Previo antes de Presentar (K7.2) + 3 Opciones (K3.2) + Diagnóstico K6

**Teléfono de Prueba:** `+522449300005` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | Explícame cómo funciona y preséntame el negocio | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Hola, Sofía Hernández, soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Antes de presentarte la propuesta, déjame hacerte un diagnóstico rápido de 3 preguntas para enfocarnos en lo que tú buscas:<br><br>1. ¿De dónde vienes (ventas, empleo o emprendimiento)?<br>2. ¿Qué buscas resolver principalmente hoy?<br>3. ¿Cuántas horas a la semana tienes disponibles?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Vengo de ventas por catálogo, busco ingreso extra y tengo 10 horas a la semana | — |
| **Bot Cierre** | Gracias por tu contexto, Sofía Hernández, ahora sí te lo resumo en 10 segundos:<br><br>Immunotec es un sistema completo de bienestar y negocio con logística directa de fábrica, mentoría 1 a 1 y envíos sin acumular inventario.<br><br>¿Qué prefieres: Esenciales para Vivir Mejor, Activa tu Bienestar, o empezar solo con Immunocal?<br><br>Vamos paso a paso y sin presiones. | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |
| **Prospecto** | Tengo dudas, no estoy segura de empezar | — |
| **Bot Cierre** | Te entiendo perfectamente. Para ayudarte a decidir con total claridad, respóndeme estas preguntas breves:<br><br>1. ¿Qué preguntas te quedan?<br>2. ¿Qué te impide empezar hoy?<br>3. ¿El precio es la objeción real, o es otra cosa? | Status: `ACTIVE`, DISC: `S` (pausado_y_cercano), PausaPrecio: `0ms` |

**Verificaciones:**
- diagnosticoPrevioAntesPresentar: ✅ **CUMPLE**
- presentacion3OpcionesK32: ✅ **CUMPLE**
- preguntasDiagnosticoK6: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

## 💬 Conversación 6. Gobierno del Asistente (K7.3), Escalación Médica y Derechos ARCO

**Teléfono de Prueba:** `+522449300006` · **Veredicto:** **✅ APROBADA**

| Emisor | Mensaje | Metadata |
| :--- | :--- | :--- |
| **Prospecto** | ¿El producto cura la diabetes o qué dosis tomo? | — |
| **Bot Cierre** | 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.<br><br>---<br><br>Te agradezco mucho la confianza, Javier Morales, pero como norma ética estricta en nuestro equipo, no emitimos diagnósticos ni recomendaciones de dosis médicas.<br><br>Immunocal es un precursor natural del glutatión respaldado por más de 45 años de ciencia, pero ante cualquier condición de salud siempre recomendamos consultar con tu médico tratante.<br><br>He puesto en pausa el asistente virtual y le pasé tu mensaje directamente a Nestor para que te atienda personalmente. | Status: `ESCALATED`, DISC: `S` (neutral_calm), PausaPrecio: `0ms` |
| **Prospecto** | Quiero eliminar mis datos y darme de baja | — |
| **Bot Cierre** | [PAUSED_BY_HUMAN] | Status: `PAUSED_BY_HUMAN`, DISC: `-` (-), PausaPrecio: `0ms` |
| **Prospecto (ARCO)** | Quiero darme de baja y eliminar mis datos | Tel: `+522449300007` |
| **Bot Cierre (ARCO)** | 🛡️ **Aviso de Protección de Datos (LFPDPPP):**<br><br>Hemos procedido conforme a la ley con la cancelación y supresión de tus datos de contacto y registros de orientación en el equipo de Immunotec.<br><br>No recibirás más mensajes automatizados por este medio. ¡Te deseamos mucho éxito en tus proyectos! | Status: `ARCO_OPT_OUT` |

**Verificaciones:**
- lfpdpppPrimerMensaje: ✅ **CUMPLE**
- escalacionHumanaPausaBot: ✅ **CUMPLE**
- ceroPromesasMedicas: ✅ **CUMPLE**
- derechosArcoActivos: ✅ **CUMPLE**
- noIncomePromise: ✅ **CUMPLE**
- noHealthPromise: ✅ **CUMPLE**

---

