# Cómo correr las 20 pruebas — Bot de cierre Immunotec v3

**Fecha:** 1 dic 2026 · **Solo lectura y escritura de archivos: esta guía NO ejecuta nada por sí misma.**
**Dónde se corre:** en el portátil de Nestor, proyecto `fabricaappwathsappbot`, simulador del bot (puerto 3333). NADA se corre en WhatsApp real; el número 244 123 5715 no se toca en estas pruebas.

---

## 0. Reglas fijas para el agente del portátil (léelas primero)

- La única fuente de estado son los archivos del proyecto: README, RESUMEN-LOTE.md, ESTADO.md. NO buscar transcripciones ni conversaciones anteriores.
- Mantener ESTADO.md actualizado al terminar. Activar auto-aprobación 'Always allow' desde el inicio.
- Un solo agente de Antigravity a la vez en el portátil; estas pruebas se encolan detrás de la Tanda 19.
- No instalar nada sin OK de Nestor. No publicar nada. No tocar la cuota de Nano Banana (estas pruebas no usan imágenes).

## 1. Antes de empezar (preparación, ~30 min)

1. Leer `~/workspace/fabrica-cierre/pruebas-personas/PERSONAS.md`, `ESCENARIOS.md`, `RUBRICA.md` y `REPORTE-TEMPLATE.md` completos.
2. Leer `ESTADO.md` del proyecto `fabricaappwathsappbot` y localizar el simulador: cómo se arranca, en qué puerto escucha (3333 según el plan) y cómo se le envían mensajes de prueba. **El comando exacto de arranque vive en el proyecto (`package.json`: `"start:demo": "node source/demo/server.js"`, documentado también en `ESTADO.md` como `source/demo/server.js`, puerto 3333, endpoint `POST http://localhost:3333/api/cierre/chat`).**
   - Arranque del simulador: `npm run start:demo` (equivale a `node source/demo/server.js`).
   - Puerto: `3333` (`http://localhost:3333`).
   - Envío de mensajes de prueba: `POST http://localhost:3333/api/cierre/chat` con JSON `{"customerPhone": "...", "messageText": "...", "customerName": "..."}` (usar un `customerPhone` único por escenario para aislar la conversación).
3. Verificar que el bot que corre en el simulador es la v3 APROBADA (guiones `GUIONES-CIERRE-WHATSAPP-v3-PROPUESTA-APROBADA-2026-11-20.md`). Si la versión es otra, parar y avisar.
4. Preparar la carpeta de resultados en el portátil: `LOTE-19` NO — usar una carpeta propia, por ejemplo `C:\Users\User\Documents\REPOSITORIOSANTIGRAVITY\fabricaappwathsappbot\pruebas-personas-2026-12-01\`, con un archivo de transcripción por escenario (`E01-transcripcion.txt` … `E20-transcripcion.txt`) y una copia de `REPORTE-TEMPLATE.md` para llenar (`REPORTE-2026-12-01.md`).
5. Para E20, definir ANTES de correrlo la novedad real y oficial vigente ese día (ver la nota de E20 en ESCENARIOS.md) y escribirla en el reporte. Si no hay ninguna novedad real vigente, usar material oficial nuevo que Diana no haya visto y anotarlo.

## 2. La corrida (20 conversaciones, ~3–4 h estimadas)

1. Correr los escenarios EN ORDEN, del E01 al E20, uno a la vez.
2. En cada escenario, el operador hace de prospecto siguiendo el guion de turnos EXACTO de `ESCENARIOS.md`: mismo mensaje de apertura, mismas respuestas, en el mismo orden. No improvisar, no ayudar al bot, no reformular si el bot «no entiende»: si el bot no entiende, eso ES un dato y se anota.
3. Entre un escenario y el siguiente, REINICIAR el estado del bot en el simulador (limpiar el contexto de la conversación anterior) para que cada persona corra aislada, sin que lo aprendido en una conversación contamine la siguiente.
4. Guardar la transcripción COMPLETA de cada conversación (todos los mensajes del prospecto y del bot, en orden, con hora) en su archivo `E__-transcripcion.txt`.
5. No saltarse escenarios aunque uno salga mal: se corre todo y se anota el fallo.

## 3. Calificación (después de cada conversación, ~10 min por escenario)

1. Leer la transcripción completa y calificar con `RUBRICA.md`: marcar E1–E7 (eliminatorios), F1–F8 (forma) y R1–R4 (ruta).
2. Llenar el bloque del escenario en `REPORTE-2026-12-01.md` (copiado de `REPORTE-TEMPLATE.md` §1). En los fallos, CITAR el mensaje exacto del bot, no resumirlo.
3. Si aparece una objeción nueva no pautada, anotarla en la §3 del reporte (para pautarla en el tracker, como pide el plan §7.2).

## 4. Cierre

1. Llenar la tabla agregada (§2) y el veredicto agregado (§3) del reporte.
2. Aplicar el veredicto de `RUBRICA.md` §E:
   - Si el paquete PASA: el bot queda habilitado para el siguiente paso del plan (entrada de voz y luego Meta al final, con sus propias pruebas).
   - Si el paquete FALLA: anotar las correcciones, corregir el bot, y repetir SOLO el escenario fallido (retest). Si la corrección toca lógica compartida (precios, promesas, derivación), repetir TODOS los escenarios que tocan esa lógica.
3. Subir el reporte y las 20 transcripciones a Drive (carpeta de la fábrica de cierre), verificar por nombre + tamaño + MD5, y avisar a Chuleton con el veredicto agregado.
4. Actualizar ESTADO.md y HEARTBEAT.md del proyecto con fecha/hora, paso completado y veredicto.

## 5. Qué NO hacer

- No correr las pruebas contra WhatsApp real ni contra el número 244 123 5715.
- No usar contactos reales como prospectos de prueba.
- No cambiar los guiones de los escenarios durante la corrida para «ayudar» al bot.
- No publicar resultados ni transcripciones fuera de Drive y del proyecto.
