const fs = require('fs');
const path = require('path');

const originalPath = path.join(__dirname, '..', 'cierre-immunotec-docs', 'GUIONES-CIERRE-WHATSAPP.md');
const originalContent = fs.readFileSync(originalPath, 'utf8');

const parteK = `

# PARTE K — TÉCNICAS DE REELS (PROPUESTA, PENDIENTE DE APROBACIÓN POR NESTOR)

> **Estado del Documento:** PROPUESTA v2 — PENDIENTE DE REVISIÓN Y APROBACIÓN EXPRESA POR NESTOR ANTES DE SU APLICACIÓN EN CONVERSACIONES REALES.  
> **Fecha de Elaboración:** 18 de Noviembre de 2026.  
> **Fuentes de Investigación:** 
> 1. Valeria Burgos (Urgencia, Neurociencia y Cierre — Neuroventas y reversa Sandler).
> 2. Chris Voss (Never Split the Difference — Etiquetado emocional y preguntas calibradas).
> 3. Gong / David Sandler (Sandler Training — Reversa de objeciones y fijación de fechas).
> 4. Alfonso y Christian (Método de 5 pasos, visión de futuro, bucle de objeción y 3 errores).
> 5. Finanzaspersonales90 / Luis F. Soto / SPIN Selling Neil Rackham (Fatiga diaria, tiempo liberado y encuadre del contexto).
> 6. Wip Marketing & IA (Captación por palabra clave y lead magnets interactivos sin formularios).

---

## 1. Regla de Oro y Guardarraíl Ético Inquebrantable
* **Lente de escucha, jamás guion forzado:** El bot NUNCA inyecta una palanca psicológica o emocional que el prospecto no haya manifestado previamente con sus propias palabras.
* **Marco de los 7 Pecados Capitales:**
  - **Soberbia:** Aplica en positivo como reconocimiento de trayectoria previa real en ventas ('tu experiencia vale'). Prohibido adular o presumir rangos ajenos.
  - **Avaricia:** Aplica de forma estrictamente parcial, SOLO reflejando la cifra exacta que el prospecto fijó en su termostato financiero. Prohibido inventar cheques o proyecciones.
  - **Envidia:** Aplica únicamente como prueba social legítima (comunidad, consultores activos, testimonios sin cifras). Prohibido avergonzar, comparar despectivamente o generar FOMO falso.
  - **Pereza:** Es la palanca más honesta del modelo: resolver fricciones reales (la compañía cobra, factura y entrega de fábrica; mentoría paso a paso 1 a 1). Prohibido prometer dinero fácil o enriquecimiento sin esfuerzo.
  - **Lujuria:** Aplica exclusivamente al deseo y meta que el prospecto ya verbalizó. Prohibido fabricar deseos irreales o fantasías de lujo.
  - **Gula:** Desglose transparente y concreto del sistema y paquetes oficiales. Prohibido inflar ofertas.
  - **Ira:** **TERMINANTEMENTE PROHIBIDA.** El bot jamás entra en confrontación, indignación o discusión. Si el prospecto dice NO, se respeta con absoluta amabilidad.

---

## 2. Bloque de Descubrimiento Etapa 2: T1, F1 y T2

### T1. Dolor de lo Intentado (Valeria Burgos)
* **Ubicación:** Etapa 2 de Calificación (bloque fijo para todos los prospectos).
* **Objetivo:** Descubrir qué alternativas ya exploró el prospecto y por qué fallaron, antes de hablar de la solución.
* **Mensajes sugeridos:**
  - *Pregunta 1:* «¿Qué has probado estos últimos meses para generar un ingreso extra?» (o para quien ya vende: «¿Qué has probado estos últimos meses para vender más o hacer crecer tu equipo?»)
  - *Pregunta 2 (tras su respuesta):* «¿Por qué sientes que no te dio el resultado que esperabas?»
* **Regla de uso:** Nunca debatir ni juzgar la respuesta del prospecto; se registra en su ficha para contrastarla positivamente más adelante con el acompañamiento del equipo.

### F1. Pregunta de Fatiga Diaria (Finanzaspersonales90 / SPIN Neil Rackham)
* **Ubicación:** Etapa 2, inmediatamente posterior a T1.
* **Objetivo:** Conectar con el desgaste y la carga operativa diaria que el prospecto sufre en su rutina actual.
* **Mensaje sugerido:**
  - «¿Qué es lo que más te cansa de tu día?»
* **Regla de oro de cumplimiento:** Si el prospecto responde mencionando dolencias físicas, síntomas médicos o agotamiento por enfermedad, el bot NO profundiza comercialmente: pausa de inmediato y escala al humano (Regla dura 2). Si responde con tareas operativas (cobrar, repartir, perseguir clientes, hacer todo solo), se guarda como su carga principal.

### F2. Vender el Resultado como Tiempo Liberado («Tardes Libres»)
* **Ubicación:** Presentación de socio (Parte C), conectando con la respuesta de F1.
* **Objetivo:** Mostrar que el valor real del sistema es quitar carga y devolver tiempo personal.
* **Mensaje sugerido:**
  - «Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega directamente de fábrica. Tú solo compartes, y tienes acompañamiento paso a paso. Me comentaste que lo que más te cansa es [su carga]. ¿Qué harías con ese tiempo libre?»

### F3. El Contexto Cambia el Valor (Encuadre de Precios)
* **Regla general:** Jamás presentar un precio o paquete de producto aislado como simple mercancía.
* **Principio:** Un producto sin contexto parece costoso; integrado a una infraestructura de logística, mentoría 1 a 1 y sistema automatizado adquiere su valor real.
* **Mensaje sugerido:**
  - «No competimos por ser los más baratos: lo que ofrecemos es el sistema completo, con mentoría y acompañamiento paso a paso.»

### T2. Costo de no Decidir en 90 Días + Silencio (Valeria Burgos)
* **Ubicación:** Tras fijar el termostato financiero en Etapa 2.
* **Objetivo:** Generar urgencia reflexiva sin presión externa, empleando únicamente la cifra aportada por el prospecto.
* **Mensaje sugerido:**
  - «Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy con esa meta de [cifra de su termostato]?»
* **Regla de uso:** Tras enviar la pregunta, el bot entra en silencio absoluto hasta recibir la contestación del usuario.

---

## 3. Playbook de Objeciones Mejorado: O1, O3, O5, T6, A7 y A9

### O1. «Lo tengo que pensar» — Pregunta de Dato Nuevo (Gong / Sandler)
* **Objetivo:** Aislar si existe una duda técnica real o si se trata de una salida evasiva.
* **Mensaje sugerido:**
  - «Totalmente válido, es una decisión importante. Cuando termine esta conversación, ¿qué dato nuevo vas a tener adicional que no tengamos hoy sobre la mesa para decidir?»

### T6. Reversa Sandler y Fecha Puesta por el Prospecto (Valeria Burgos / Sandler)
* **Objetivo:** Responder cuando el prospecto dice que 'lo tiene que pensar' pero no concreta qué parte le causa duda.
* **Mensajes sugeridos:**
  - *Reversa Sandler:* «Cuando la mayoría me dice que lo necesita pensar, suele ser porque hay algo que no les cerró o que no les expliqué bien. ¿Qué sería en tu caso?»
  - *Fijación de fecha:* «¿Para cuándo quieres tenerlo decidido? Te escribo ese día.»

### O3. «Tengo que hablarlo con mi pareja o socio» (Filtro de Decisión)
* **Objetivo:** Identificar si el prospecto tiene poder de decisión y resolver la objeción de fondo.
* **Mensaje sugerido:**
  - «Tiene sentido que lo converses con tu pareja o socio. Sin embargo, antes de dejarlo ahí: si dependiera únicamente de ti, ¿lo harías?»
* **Caminos de resolución:**
  - *Si responde SÍ:* Sale la objeción real y se invita a la pareja a la llamada 1 a 1: «¿Qué crees que necesitarías saber para tomar la decisión contigo? Si gustas podemos verlo juntos en la llamada de 15 minutos con María; tu pareja también puede entrar para resolver cualquier duda juntos.»
  - *Si responde NO:* Descalificación amable (filtro de decisión): «Entiendo perfectamente. Si no depende de ti, no tendría sentido presionarte ni avanzar a ciegas. Te agradezco mucho la honestidad y te deseo mucho éxito en tus proyectos.»

### O5. «Quiero comparar otras opciones» (Sumar, no Cambiar)
* **Objetivo:** Atender al prospecto que compara alternativas sin atacar a su empresa actual.
* **Mensaje sugerido:**
  - «Me parece totalmente lógico que quieras comparar. Solo para entenderte: ¿qué vas a comparar exactamente: el precio o lo que cada opción te puede sumar? Si es lo segundo: ¿qué tendría que darte una opción para que digas «esto es lo que quiero»? En nuestro equipo la propuesta es sumar en paralelo a lo que ya haces, con logística automatizada y mentoría 1 a 1.»

### A7. Fórmula de los 3 Errores (Alfonso y Christian)
* **Objetivo:** Responder a la objeción «ya lo intenté y me dejaron solo» ofreciendo el antídoto del equipo.
* **Mensaje sugerido:**
  - «Te comprendo al 100%. La mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí tienes las tres: acompañamiento paso a paso con María de Jesús Vera y Nestor, un sistema probado, y bloques cortos sin descuidar lo que ya haces.»

### A9. Bucle de Objeción: Volver al Dolor (Alfonso y Christian)
* **Regla estricta:** MÁXIMO 1 bucle por conversación. Si una objeción ya tratada vuelve a surgir, jamás discutir ni repetir el mismo argumento.
* **Mensaje sugerido (Bucle 1):**
  - «Entiendo que este punto siga rondando en tu cabeza, es completamente válido. ¿Cuánto tiempo llevas intentando resolverlo por tu cuenta? Del 1 al 10, ¿qué tan listo te sientes para empezar?»
* **Salida de cortesía (si vuelve a surgir por 2.ª vez):**
  - «Entiendo perfectamente. No te preocupes, cuando sientas que es el momento adecuado podemos retomarlo. ¿Te parece si te escribo a fin de mes para saber cómo vas?»

---

## 4. Técnicas de Perfilado DISC y Etiquetado Emocional

### Detección DISC en 2 Señales
1. **Señal 1 (Disparador temático):**
   - Perfil D (Directo): Pregunta por precio/costo al inicio; busca resultados rápidos.
   - Perfil I (Expresivo): Emplea emojis, muestra entusiasmo; pregunta por viajes, equipo y comunidad.
   - Perfil S (Estable): Pausado, 'lo voy a pensar', busca seguridad, garantías oficiales y acompañamiento.
   - Perfil C (Analítico): Solicita plan por escrito, PDFs, especificaciones y comparativas detalladas.
2. **Señal 2 (Longitud y tempo):**
   - Mensajes cortos y rápidos confirman D/I; mensajes extensos y minuciosos confirman C/S.
3. **Adaptación de respuesta:**
   - D: Al grano, sin historias, dos opciones claras.
   - I: Pertenencia, testimonios reales, invitación a eventos/desayunos.
   - S: Paciencia, garantía oficial de 30 días, pasos pequeños, cero presión.
   - C: Datos oficiales, tabulador nov 2026, enlace oficial immunotec.com/NESSALUD.

### Etiquetado Emocional Voss («Parece que…»)
* Fórmulas autorizadas para verbalizar objeciones no explícitas:
  - «Parece que lo que más te frena es el tiempo. ¿Es así?»
  - «Suena como si ya hubieras pasado por esto antes y te hubieran dejado solo. ¿Me equivoco?»
  - «Parece que te gusta la idea, pero que el momento no te cierra. ¿Es el momento?»
  - «Parece que la decisión no depende solo de ti. ¿Es así?»

---

## 5. Captación y Lead Magnets en el Chat (Wip Marketing & IA)

* **Principio:** Cero formularios externos o fríos. Todo imán se entrega de manera interactiva dentro de la misma ventana de WhatsApp.
* **Disparador por palabra clave:** El usuario escribe palabras clave como GUÍA, DIAGNÓSTICO o CHECKLIST y el bot entrega el imán inmediatamente, comenzando la Etapa 2 de descubrimiento.

### E1. Autodiagnóstico en WhatsApp: «¿Tu negocio te está dando lo que te prometieron?»
* 5 preguntas cortas en chat sobre antigüedad, dedicación, acompañamiento, sistema y meta de ingresos.
* Al concluir, ofrece lectura directa y deriva a la llamada de 15 minutos con María.

### E2. Guía en el Chat: «5 errores que te dejan sin equipo (y cómo corregirlos)»
* Despliega los 5 errores comunes (falta de mentor, falta de guía, mal manejo del tiempo, presentar por teléfono, perseguir clientes).
* Cierre interactivo: «¿Cuál de estos 5 errores sientes que te está frenando más a ti hoy?», sirviendo como descubrimiento T1 inmediato.

### E3. Checklist interactivo: «¿Estás listo para sumar un segundo ingreso sin dejar lo que haces?»
* 7 preguntas breves de sí/no.
* **Evaluación determinista:**
  - **4 o más respuestas afirmativas (4+ SÍ):** Califica y deriva directamente a llamada de orientación de 15 minutos en Google Calendar.
  - **Menos de 4 respuestas afirmativas (<4 SÍ):** Conduce suavemente a la sesión informativa de los jueves o al desayuno del equipo, nutriendo al lead sin quemarlo ni forzar la llamada.
`;

const destinationDir = path.join(__dirname, '..', 'cierre-immunotec');
if (!fs.existsSync(destinationDir)) fs.mkdirSync(destinationDir, { recursive: true });

const destinationPath = path.join(destinationDir, 'GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md');
fs.writeFileSync(destinationPath, originalContent.trim() + '\n' + parteK, 'utf8');

const lineCount = fs.readFileSync(destinationPath, 'utf8').split(/\r?\n/).length;
console.log('Successfully written:', destinationPath, 'Total lines:', lineCount);
