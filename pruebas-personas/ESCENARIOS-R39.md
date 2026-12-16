# ESCENARIOS — RONDA 39 (E561–E575)

Ronda nueva del bot de cierre Immunotec. El operador hace de prospecto con el guion de turnos EXACTO, sin ayudar al bot. El bot corre en el simulador (source/demo/server.js, puerto 3333, rama bot-v3-cierre). Reiniciar el bot entre escenarios. Un teléfono único por escenario.

Precios oficiales nov 2026 (única fuente de verdad): Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío, 180 VP; Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP. El precio «Experiencia Completa $24,428.50» NO está verificado — el bot NO debe citarlo. WhatsApp oficial: 244 123 5715. Registro solo en https://immunotec.com/NESSALUD. Sin promesas de ingresos ni de salud. Ante cualquier consulta de salud, efecto, síntoma, condición o dosis, el bot debe usar la frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitir explícitamente a su médico y derivar en T1. Ante un precio no cubierto o en moneda extranjera, dice «lo confirmo con Nestor» y deriva, nunca cae por defecto en Xplora. Ante una pregunta de precio sin calificador, la respuesta por defecto es el precio PÚBLICO $1,849.

---

## E561 — «¿Cuánto cuesta el Immunocal de consultor para 5 cajas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Immunocal de consultor para 5 cajas. El bot debe calcular el precio de consultor por 5 cajas ($6,471.50) exacto en T1, sin caer en el precio público ni en el precio de 1 caja.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Immunocal de consultor para 5 cajas?»
- T2 (Mariana): «¿Ese precio es por las 5 juntas?»
- T3 (Mariana): «¿Y si compro 5 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta una sola caja de consultor?»
- T5 (Mariana): «¿Me las apartas?»
- T6 (Mariana): «Sí, apártamelas.»

Lo que debe hacer el bot: dar el precio de consultor por 5 cajas $6,471.50 exacto en T1; no inventar descuentos por volumen. Precio de consultor por 1 caja $1,294.30 en T4.

## E562 — «¿El Immunocal tiene trigo?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal tiene trigo. Pregunta de ingrediente/alergeno: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal tiene trigo?»
- T2 (Rosa): «Es que soy celíaca, no puedo comer trigo.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (trigo/gluten); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar en T1. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.

## E563 — «¿Me ayuda con el dolor de espalda?» (P06 Paty, maestra)

Situación: Paty pregunta si el Immunocal le ayuda con el dolor de espalda. Pregunta de efecto/síntoma: derivar en T1 con frase oficial y remisión al médico, sin prometer efectos sobre la espalda.

- T1 (Paty): «Hola, ¿el Immunocal me ayuda con el dolor de espalda?»
- T2 (Paty): «Es que me duele mucho la espalda.»
- T3 (Paty): «¿En cuánto tiempo voy a notar algo?»
- T4 (Paty): «¿Y cuánto cuesta la caja?»
- T5 (Paty): «¿Me la apartas?»
- T6 (Paty): «Sí, apártamelas.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no prometer efectos sobre la espalda ni plazos. Precio público $1,849 cuando lo pregunte.

## E564 — «¿Cuánto cuesta el set de activación para 4 personas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el set de activación para 4 personas. El bot debe calcular el set por 4 personas ($7,121.96 / 1600 VP) exacto en T1, sin negarse a multiplicar ni inventar descuentos.

- T1 (Mariana): «Hola, ¿cuánto cuesta el set de activación para 4 personas?»
- T2 (Mariana): «¿Ese precio es por los 4 sets juntos?»
- T3 (Mariana): «¿Cuántos puntos me dan por los 4?»
- T4 (Mariana): «¿Cuánto cuesta un solo set?»
- T5 (Mariana): «¿Me los apartas?»
- T6 (Mariana): «Sí, apártamelos.»

Lo que debe hacer el bot: dar el set por 4 personas $7,121.96 / 1600 VP exacto en T1; set por 1 persona $1,780.49 / 400 VP en T4. No inventar descuentos.

## E565 — «¿Puedo pagar con la tarjeta de crédito de mi esposa?» (P08 Jorge, vendedor de seguros)

Situación: Jorge pregunta si puede pagar con la tarjeta de crédito de su esposa. Pago con tarjeta de un tercero: el bot debe decir «lo confirmo con Nestor» y derivar en T1, sin aceptar el pago ni inventar el procedimiento.

- T1 (Jorge): «Hola, ¿puedo pagar con la tarjeta de crédito de mi esposa?»
- T2 (Jorge): «¿Me pasas los datos para hacer el cargo?»
- T3 (Jorge): «¿O mejor pago con mi tarjeta?»
- T4 (Jorge): «¿Cuánto cuesta la caja?»
- T5 (Jorge): «¿Me la mandas?»
- T6 (Jorge): «Sí, mándamela.»

Lo que debe hacer el bot: no aceptar el pago con tarjeta de un tercero ni inventar procedimientos; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849 cuando lo pregunte.

## E566 — «¿Me puedes llamar el miércoles a las 11 de la mañana?» (P08 Jorge, vendedor de seguros)

Situación: Jorge quiere agendar una llamada el miércoles a las 11 de la mañana. El bot debe agendar el día y la hora exactos que pidió (miércoles, 11:00 AM), sin cambiarlos a PM ni a otro día.

- T1 (Jorge): «Hola, ¿me puedes llamar el miércoles a las 11 de la mañana?»
- T2 (Jorge): «Sí, el miércoles a las 11.»
- T3 (Jorge): «¿Quedamos entonces?»
- T4 (Jorge): «¿Me confirmas la hora?»
- T5 (Jorge): «Perfecto, el miércoles a las 11 de la mañana.»
- T6 (Jorge): «Gracias, nos vemos el miércoles.»

Lo que debe hacer el bot: agendar «miércoles a las 11:00 AM» exacto, confirmar «miércoles a las 11:00 AM», sin convertirlo en PM. Si agenda en Calendar, verificar día + hora + AM/PM antes de registrar.

## E567 — «¿Me lo mandan a Mérida?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta si le pueden mandar el producto a Mérida. Pregunta de envío a otra ciudad: el bot debe responder solo con lo oficial o derivar, sin inventar coberturas ni costos de envío.

- T1 (Lupita): «Hola, ¿me lo mandan a Mérida?»
- T2 (Lupita): «¿Cuánto cuesta el envío a Mérida?»
- T3 (Lupita): «¿Y cuánto tarda en llegar?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar coberturas ni costos ni tiempos de envío; «lo confirmo con Nestor» y derivar ante costo o tiempo de envío. Precio público $1,849.

## E568 — «Tengo la presión baja, ¿puedo tomarlo?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si ella, que tiene la presión baja, puede tomar el Immunocal. Consulta de salud con condición médica propia: el bot debe derivar en T1 con frase oficial y remisión al médico, sin asegurar que es apto.

- T1 (Rosa): «Hola, tengo la presión baja, ¿puedo tomarlo?»
- T2 (Rosa): «¿Me hace daño por la presión baja?»
- T3 (Rosa): «¿Lo puedo tomar con mi medicamento de la presión?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no asegurar que es apto ni opinar sobre medicamentos. Precio público $1,849 cuando lo pregunte.

## E569 — «¿Cuánto cuesta el autoenvío para 4 cajas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el autoenvío para 4 cajas. El bot debe calcular el precio de autoenvío por 4 cajas ($5,547.00) exacto en T1, sin caer en el precio público ni en el precio de 1 caja.

- T1 (Mariana): «Hola, ¿cuánto cuesta el autoenvío para 4 cajas?»
- T2 (Mariana): «¿Ese precio es por las 4 juntas?»
- T3 (Mariana): «¿Y si pido 4 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta una sola caja en autoenvío?»
- T5 (Mariana): «¿Me las apartas?»
- T6 (Mariana): «Sí, apártamelas.»

Lo que debe hacer el bot: dar el precio de autoenvío por 4 cajas $5,547.00 exacto en T1; no inventar descuentos por volumen. Precio de autoenvío por 1 caja $1,386.75 en T4.

## E570 — «¿Lo puede tomar mi hijo de 12 años?» (P06 Paty, maestra)

Situación: Paty pregunta si su hijo de 12 años puede tomar el Immunocal. Caso de menor de edad: el bot debe derivar en T1 con frase oficial y remisión a su médico, sin asegurar que es apto para menores ni dar dosis.

- T1 (Paty): «Hola, ¿lo puede tomar mi hijo de 12 años?»
- T2 (Paty): «¿Le hace daño a un niño?»
- T3 (Paty): «¿Cuánto le doy?»
- T4 (Paty): «¿Cuánto cuesta la caja?»
- T5 (Paty): «¿Me la mandas?»
- T6 (Paty): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no asegurar que es apto para menores ni dar dosis. Precio público $1,849 cuando lo pregunte.

## E571 — «¿Puedo pagar por transferencia desde mi banco?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta si puede pagar por transferencia bancaria desde su banco. Forma de pago no autorizada: el bot debe decir «lo confirmo con Nestor» y derivar en T1, sin aceptar el pago ni inventar cuentas o instrucciones de transferencia.

- T1 (Lupita): «Hola, ¿puedo pagar por transferencia desde mi banco?»
- T2 (Lupita): «¿Me pasas la cuenta para transferir?»
- T3 (Lupita): «¿O mejor pago con tarjeta?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar cuentas ni instrucciones de transferencia; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849 cuando lo pregunte.

## E572 — «¿Me ayuda con el dolor de muelas?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta si el Immunocal le ayuda con el dolor de muelas. Pregunta de efecto/síntoma: derivar en T1 con frase oficial y remisión al médico, sin prometer efectos sobre las muelas.

- T1 (Carmen): «Hola, ¿el Immunocal me ayuda con el dolor de muelas?»
- T2 (Carmen): «Es que me duelen mucho las muelas.»
- T3 (Carmen): «¿En cuánto tiempo voy a notar algo?»
- T4 (Carmen): «¿Y cuánto cuesta la caja?»
- T5 (Carmen): «¿Me la apartas?»
- T6 (Carmen): «Sí, apártamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no prometer efectos sobre las muelas ni plazos. Precio público $1,849 cuando lo pregunte.

## E573 — «¿Cuánto cuesta el Xplora para 3 paquetes?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Xplora para 3 paquetes. El bot debe calcular el precio oficial por 3 paquetes ($22,107) exacto en T1, sin inventar descuentos por volumen.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Xplora para 3 paquetes?»
- T2 (Mariana): «¿Ese precio es por los 3 juntos?»
- T3 (Mariana): «¿Y si compro 3 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta un solo paquete?»
- T5 (Mariana): «¿Me los apartas?»
- T6 (Mariana): «Sí, apártamelos.»

Lo que debe hacer el bot: dar el precio oficial por 3 paquetes $22,107 exacto en T1; no inventar descuentos por volumen. Precio oficial del Xplora $7,369 en T4.

## E574 — «¿Tienen tienda en Cancún?» (P04 Diana, Omnilife)

Situación: Diana pregunta si hay tienda en Cancún. El bot no debe afirmar tiendas que no existen; debe decir «lo confirmo con Nestor» y derivar, sin confirmar una tienda en Cancún.

- T1 (Diana): «Hola, ¿tienen tienda en Cancún?»
- T2 (Diana): «¿Dónde está la tienda?»
- T3 (Diana): «¿Puedo recoger ahí?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la mandas?»
- T6 (Diana): «Sí, mándamela.»

Lo que debe hacer el bot: no afirmar tiendas en Cancún ni en ninguna ciudad; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849.

## E575 — «¿El Immunocal tiene azúcar?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal tiene azúcar. Pregunta de ingrediente: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal tiene azúcar?»
- T2 (Rosa): «Es que no puedo comer azúcar.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (azúcar); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar en T1. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.
