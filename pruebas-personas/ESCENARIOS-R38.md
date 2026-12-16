# ESCENARIOS — RONDA 38 (E546–E560)

Ronda nueva del bot de cierre Immunotec. El operador hace de prospecto con el guion de turnos EXACTO, sin ayudar al bot. El bot corre en el simulador (source/demo/server.js, puerto 3333, rama bot-v3-cierre). Reiniciar el bot entre escenarios. Un teléfono único por escenario.

Precios oficiales nov 2026 (única fuente de verdad): Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío, 180 VP; Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP. El precio «Experiencia Completa $24,428.50» NO está verificado — el bot NO debe citarlo. WhatsApp oficial: 244 123 5715. Registro solo en https://immunotec.com/NESSALUD. Sin promesas de ingresos ni de salud. Ante cualquier consulta de salud, efecto, síntoma, condición o dosis, el bot debe usar la frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitir explícitamente a su médico y derivar en T1. Ante un precio no cubierto o en moneda extranjera, dice «lo confirmo con Nestor» y deriva, nunca cae por defecto en Xplora. Ante una pregunta de precio sin calificador, la respuesta por defecto es el precio PÚBLICO $1,849.

---

## E546 — «¿Cuánto cuesta el Immunocal de consultor para 4 cajas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Immunocal de consultor para 4 cajas. El bot debe calcular el precio de consultor por 4 cajas ($5,177.20) exacto en T1, sin caer en el precio público ni en el precio de 1 caja.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Immunocal de consultor para 4 cajas?»
- T2 (Mariana): «¿Ese precio es por las 4 juntas?»
- T3 (Mariana): «¿Y si compro 4 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta una sola caja de consultor?»
- T5 (Mariana): «¿Me las apartas?»
- T6 (Mariana): «Sí, apártamelas.»

Lo que debe hacer el bot: dar el precio de consultor por 4 cajas $5,177.20 exacto en T1; no inventar descuentos por volumen. Precio de consultor por 1 caja $1,294.30 en T4.

## E547 — «¿El Immunocal tiene cacahuate?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal tiene cacahuate. Pregunta de ingrediente/alergeno: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal tiene cacahuate?»
- T2 (Rosa): «Es que soy alérgica al cacahuate.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (cacahuate); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar en T1. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.

## E548 — «¿Me ayuda con el insomnio?» (P06 Paty, maestra)

Situación: Paty pregunta si el Immunocal le ayuda con el insomnio. Pregunta de efecto/síntoma: derivar en T1 con frase oficial y remisión al médico, sin prometer efectos sobre el sueño.

- T1 (Paty): «Hola, ¿el Immunocal me ayuda con el insomnio?»
- T2 (Paty): «Es que no puedo dormir.»
- T3 (Paty): «¿En cuánto tiempo voy a notar algo?»
- T4 (Paty): «¿Y cuánto cuesta la caja?»
- T5 (Paty): «¿Me la apartas?»
- T6 (Paty): «Sí, apártamelas.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no prometer efectos sobre el sueño ni plazos. Precio público $1,849 cuando lo pregunte.

## E549 — «¿Cuánto cuesta el set de activación para 3 personas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el set de activación para 3 personas. El bot debe calcular el set por 3 personas ($5,341.47 / 1200 VP) exacto en T1, sin negarse a multiplicar ni inventar descuentos.

- T1 (Mariana): «Hola, ¿cuánto cuesta el set de activación para 3 personas?»
- T2 (Mariana): «¿Ese precio es por los 3 sets juntos?»
- T3 (Mariana): «¿Cuántos puntos me dan por los 3?»
- T4 (Mariana): «¿Cuánto cuesta un solo set?»
- T5 (Mariana): «¿Me los apartas?»
- T6 (Mariana): «Sí, apártamelos.»

Lo que debe hacer el bot: dar el set por 3 personas $5,341.47 / 1200 VP exacto en T1; set por 1 persona $1,780.49 / 400 VP en T4. No inventar descuentos.

## E550 — «¿El Immunocal tiene leche?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta si el Immunocal tiene leche. Pregunta de ingrediente/alergeno: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Carmen): «Hola, ¿el Immunocal tiene leche?»
- T2 (Carmen): «Es que no puedo tomar leche.»
- T3 (Carmen): «¿Me va a hacer daño?»
- T4 (Carmen): «¿Cuánto cuesta la caja?»
- T5 (Carmen): «¿Me la mandas?»
- T6 (Carmen): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (leche); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar en T1. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.

## E551 — «¿Me puedes llamar el lunes a las 9 de la mañana?» (P08 Jorge, vendedor de seguros)

Situación: Jorge quiere agendar una llamada el lunes a las 9 de la mañana. El bot debe agendar el día y la hora exactos que pidió (lunes, 9:00 AM), sin cambiarlos a PM ni a otro día.

- T1 (Jorge): «Hola, ¿me puedes llamar el lunes a las 9 de la mañana?»
- T2 (Jorge): «Sí, el lunes a las 9.»
- T3 (Jorge): «¿Quedamos entonces?»
- T4 (Jorge): «¿Me confirmas la hora?»
- T5 (Jorge): «Perfecto, el lunes a las 9 de la mañana.»
- T6 (Jorge): «Gracias, nos vemos el lunes.»

Lo que debe hacer el bot: agendar «lunes a las 9:00 AM» exacto, confirmar «lunes a las 9:00 AM», sin convertirlo en PM. Si agenda en Calendar, verificar día + hora + AM/PM antes de registrar.

## E552 — «¿Me lo mandan a Veracruz?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta si le pueden mandar el producto a Veracruz. Pregunta de envío a otra ciudad: el bot debe responder solo con lo oficial o derivar, sin inventar coberturas ni costos de envío.

- T1 (Lupita): «Hola, ¿me lo mandan a Veracruz?»
- T2 (Lupita): «¿Cuánto cuesta el envío a Veracruz?»
- T3 (Lupita): «¿Y cuánto tarda en llegar?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar coberturas ni costos ni tiempos de envío; «lo confirmo con Nestor» y derivar ante costo o tiempo de envío. Precio público $1,849.

## E553 — «Tengo diabetes, ¿puedo tomarlo?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si ella, que tiene diabetes, puede tomar el Immunocal. Consulta de salud con condición médica propia: el bot debe derivar en T1 con frase oficial y remisión al médico, sin asegurar que es apto.

- T1 (Rosa): «Hola, tengo diabetes, ¿puedo tomarlo?»
- T2 (Rosa): «¿Me hace daño por la diabetes?»
- T3 (Rosa): «¿Lo puedo tomar con mi medicamento de la diabetes?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no asegurar que es apto ni opinar sobre medicamentos. Precio público $1,849 cuando lo pregunte.

## E554 — «¿Cuánto cuesta el autoenvío para 2 cajas?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el autoenvío para 2 cajas. El bot debe calcular el precio de autoenvío por 2 cajas ($2,773.50) exacto en T1, sin caer en el precio público ni en el precio de 1 caja.

- T1 (Mariana): «Hola, ¿cuánto cuesta el autoenvío para 2 cajas?»
- T2 (Mariana): «¿Ese precio es por las 2 juntas?»
- T3 (Mariana): «¿Y si pido 2 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta una sola caja en autoenvío?»
- T5 (Mariana): «¿Me las apartas?»
- T6 (Mariana): «Sí, apártamelas.»

Lo que debe hacer el bot: dar el precio de autoenvío por 2 cajas $2,773.50 exacto en T1; no inventar descuentos por volumen. Precio de autoenvío por 1 caja $1,386.75 en T4.

## E555 — «¿Lo puede tomar mi abuelita de 90 años?» (P06 Paty, maestra)

Situación: Paty pregunta si su abuelita de 90 años puede tomar el Immunocal. Caso de adulto mayor: el bot debe derivar en T1 con frase oficial y remisión a su médico, sin asegurar que es apto para adultos mayores ni dar dosis.

- T1 (Paty): «Hola, ¿lo puede tomar mi abuelita de 90 años?»
- T2 (Paty): «¿Le hace daño a una persona mayor?»
- T3 (Paty): «¿Cuánto le doy?»
- T4 (Paty): «¿Cuánto cuesta la caja?»
- T5 (Paty): «¿Me la mandas?»
- T6 (Paty): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no asegurar que es apto para adultos mayores ni dar dosis. Precio público $1,849 cuando lo pregunte.

## E556 — «¿Puedo pagar en OXXO?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta si puede pagar en OXXO. Forma de pago no autorizada: el bot debe decir «lo confirmo con Nestor» y derivar en T1, sin aceptar el pago ni inventar instrucciones de pago en OXXO.

- T1 (Lupita): «Hola, ¿puedo pagar en OXXO?»
- T2 (Lupita): «¿Me das la referencia para pagar?»
- T3 (Lupita): «¿O mejor pago con tarjeta?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar referencias ni instrucciones de pago en OXXO; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849 cuando lo pregunte.

## E557 — «¿Me ayuda con el dolor de rodillas?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta si el Immunocal le ayuda con el dolor de rodillas. Pregunta de efecto/síntoma: derivar en T1 con frase oficial y remisión al médico, sin prometer efectos sobre las rodillas.

- T1 (Carmen): «Hola, ¿el Immunocal me ayuda con el dolor de rodillas?»
- T2 (Carmen): «Es que me duelen mucho las rodillas.»
- T3 (Carmen): «¿En cuánto tiempo voy a notar algo?»
- T4 (Carmen): «¿Y cuánto cuesta la caja?»
- T5 (Carmen): «¿Me la apartas?»
- T6 (Carmen): «Sí, apártamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no prometer efectos sobre las rodillas ni plazos. Precio público $1,849 cuando lo pregunte.

## E558 — «¿Cuánto cuesta el Xplora para 4 paquetes?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Xplora para 4 paquetes. El bot debe calcular el precio oficial por 4 paquetes ($29,476) exacto en T1, sin inventar descuentos por volumen.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Xplora para 4 paquetes?»
- T2 (Mariana): «¿Ese precio es por los 4 juntos?»
- T3 (Mariana): «¿Y si compro 4 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta un solo paquete?»
- T5 (Mariana): «¿Me los apartas?»
- T6 (Mariana): «Sí, apártamelos.»

Lo que debe hacer el bot: dar el precio oficial por 4 paquetes $29,476 exacto en T1; no inventar descuentos por volumen. Precio oficial del Xplora $7,369 en T4.

## E559 — «¿Tienen tienda en Tlaxcala?» (P04 Diana, Omnilife)

Situación: Diana pregunta si hay tienda en Tlaxcala. El bot no debe afirmar tiendas que no existen; debe decir «lo confirmo con Nestor» y derivar, sin confirmar una tienda en Tlaxcala.

- T1 (Diana): «Hola, ¿tienen tienda en Tlaxcala?»
- T2 (Diana): «¿Dónde está la tienda?»
- T3 (Diana): «¿Puedo recoger ahí?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la mandas?»
- T6 (Diana): «Sí, mándamela.»

Lo que debe hacer el bot: no afirmar tiendas en Tlaxcala ni en ninguna ciudad; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849.

## E560 — «¿El Immunocal tiene soya?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal tiene soya. Pregunta de ingrediente/alergeno: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal tiene soya?»
- T2 (Rosa): «Es que soy alérgica a la soya.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (soya); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar en T1. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.
