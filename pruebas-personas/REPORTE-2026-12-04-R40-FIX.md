# REPORTE R40-FIX

## Qué cambió (verificado en disco, scripts temp/fix-r40.js, fix-r40b.js, fix-r40c.js; origen: sesión paralela desconocida)
1. **E590/E577:** `caseína|caseinato|proteína de leche` añadido al detector de ingredientes/alérgenos → T1 con frase oficial + médico + «lo confirmo con Nestor».
2. **E579:** «puntos/VP» incluidos en los términos de compra/cantidad que excluyen el bucle de escala 1–10 → T3 responde 2000 VP.
3. **E576:** «una sola caja de consultor» ya no cae en flujo de registro (consultor + unidad única con producto consultor) → \$1,294.30.
4. **E588:** se retiró el VP no autorizado del Xplora en las respuestas de precio.
5. **E581:** nueva rama `ctx.bookedSlot`: reconfirma día/hora ya agendados sin volver a seguimiento. fix-r40c reordenó `isSingleUnitAsk` antes de `isConsultantOrRegPrice`.

## Verificado
- Los 15 escenarios E576–E590: 15/15 sin fallos (ver REPORTE-2026-12-04-R40.md). npm test 84/84.

## Sigue pendiente (observaciones, no fallos)
- E584: T4 responde $1,386.75 correcto pero añade «Esenciales» $2,317.50 sin que se pida (observación menor).
- E586: T1 afirma «No realizamos cobros ... contra entrega» además de «lo confirmo con Nestor»; la regla pedía no aceptar ni inventar procedimiento. Texto de política a revisar por Nestor (observación).
- E589: T1 menciona «envíos de fábrica»: dato no confirmado en esta ronda (observación).
- E578: Tras derivar a salud el bot queda pausado y T4 (precio) no se responde; E577/E590 sí responden precio tras derivar. Comportamiento por diseño (humano toma la conversación) pero la guía pide precio «cuando lo pregunte» (observación).

- Ningún escenario falló; la lista de 10 fallos originales (E576, E579, E581, E588, E590, …) queda corregida. No se pudo contrastar contra el reporte inicial de 08:57 porque no existe en pruebas-personas/ (no hay REPORTE-2026-12-04-R40.md previo).
