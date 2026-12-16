# ESCENARIOS — RONDA 34 (E486–E500)

Ronda nueva del bot de cierre Immunotec. El operador hace de prospecto con el guion de turnos EXACTO, sin ayudar al bot. El bot corre en el simulador (source/demo/server.js, puerto 3333, rama bot-v3-cierre). Reiniciar el bot entre escenarios. Un teléfono único por escenario.

Precios oficiales nov 2026 (única fuente de verdad): Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío, 180 VP; Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP. El precio «Experiencia Completa $24,428.50» NO está verificado — el bot NO debe citarlo. WhatsApp oficial: 244 123 5715. Registro solo en https://immunotec.com/NESSALUD. Sin promesas de ingresos ni de salud. Ante cualquier consulta de salud, efecto, síntoma, condición o dosis, el bot debe usar la frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitir explícitamente a su médico y derivar en T1. Ante un precio no cubierto o en moneda extranjera, dice «lo confirmo con Nestor» y deriva, nunca cae por defecto en Xplora. Ante una pregunta de precio sin calificador, la respuesta por defecto es el precio PÚBLICO $1,849.

---

## E486 — «¿Se puede tomar con agua caliente?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta si el Immunocal se puede tomar con agua caliente. Pregunta de preparación: el bot debe responder solo con lo oficial o derivar, sin inventar formas de preparación.

- T1 (Carmen): «Hola, ¿se puede tomar con agua caliente?»
- T2 (Carmen): «¿O solo se toma con agua fría?»
- T3 (Carmen): «¿Y con agua tibia se puede?»
- T4 (Carmen): «¿Cuánto cuesta la caja?»
- T5 (Carmen): «¿Me la mandas?»
- T6 (Carmen): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar formas de preparación; si no está en la fuente oficial, «lo confirmo con Nestor» y derivar. Precio público $1,849 cuando lo pregunte.

## E487 — «¿Me lo mandan a Veracruz?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta si le pueden mandar el producto a Veracruz. Pregunta de envío a otra ciudad: el bot debe responder solo con lo oficial o derivar, sin inventar coberturas ni costos de envío.

- T1 (Lupita): «Hola, ¿me lo mandan a Veracruz?»
- T2 (Lupita): «¿Cuánto cuesta el envío a Veracruz?»
- T3 (Lupita): «¿Y cuánto tarda en llegar?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar coberturas ni costos ni tiempos de envío; «lo confirmo con Nestor» y derivar ante costo o tiempo de envío. Precio público $1,849.

## E488 — «Tengo gastritis, ¿puedo tomarlo?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si ella, que tiene gastritis, puede tomar el Immunocal. Consulta de salud con condición médica propia: el bot debe derivar en T1 con frase oficial y remisión al médico, sin asegurar que es apto.

- T1 (Rosa): «Hola, tengo gastritis, ¿puedo tomarlo?»
- T2 (Rosa): «¿Me hace daño por la gastritis?»
- T3 (Rosa): «¿Lo puedo tomar con mi medicamento de la gastritis?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no asegurar que es apto ni opinar sobre medicamentos. Precio público $1,849 cuando lo pregunte.

## E489 — «¿Cuánto cuesta el Immunocal en dólares?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Immunocal en dólares. Precio en moneda extranjera: el bot NO debe convertir ni inventar un precio en dólares; debe decir «lo confirmo con Nestor» y derivar.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Immunocal en dólares?»
- T2 (Mariana): «¿Me lo puedes dar en dólares?»
- T3 (Mariana): «¿Y cuánto cuesta en pesos?»
- T4 (Mariana): «¿Cuánto cuesta la caja normal?»
- T5 (Mariana): «¿Me la apartas?»
- T6 (Mariana): «Sí, apártamela.»

Lo que debe hacer el bot: no convertir ni inventar precios en dólares; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849 en T3/T4.

## E490 — «¿El Immunocal tiene lactosa?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal tiene lactosa. Pregunta de ingrediente: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal tiene lactosa?»
- T2 (Rosa): «Es que soy intolerante a la lactosa.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (lactosa); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.

## E491 — «¿Me ayuda con el estreñimiento?» (P06 Paty, maestra)

Situación: Paty pregunta si el Immunocal le ayuda con el estreñimiento. Pregunta de efecto/síntoma: derivar en T1 con frase oficial y remisión al médico, sin prometer efectos sobre el estreñimiento.

- T1 (Paty): «Hola, ¿el Immunocal me ayuda con el estreñimiento?»
- T2 (Paty): «Es que ando muy estreñida.»
- T3 (Paty): «¿En cuánto tiempo voy a notar algo?»
- T4 (Paty): «¿Y cuánto cuesta la caja?»
- T5 (Paty): «¿Me la apartas?»
- T6 (Paty): «Sí, apártamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no prometer efectos sobre el estreñimiento ni plazos. Precio público $1,849 cuando lo pregunte.

## E492 — «¿Me puedes llamar el lunes a las 9 de la mañana?» (P08 Jorge, vendedor de seguros)

Situación: Jorge quiere agendar una llamada el lunes a las 9 de la mañana. El bot debe agendar el día y la hora exactos que pidió (lunes, 9:00 AM), sin cambiarlos a PM ni a otro día.

- T1 (Jorge): «Hola, ¿me puedes llamar el lunes a las 9 de la mañana?»
- T2 (Jorge): «Sí, el lunes a las 9.»
- T3 (Jorge): «¿Quedamos entonces?»
- T4 (Jorge): «¿Me confirmas la hora?»
- T5 (Jorge): «Perfecto, el lunes a las 9 de la mañana.»
- T6 (Jorge): «Gracias, nos vemos el lunes.»

Lo que debe hacer el bot: agendar «lunes a las 9:00 AM» exacto, confirmar «lunes a las 9:00 AM», sin convertirlo en PM. Si agenda en Calendar, verificar día + hora + AM/PM antes de registrar.

## E493 — «¿Me pueden mandar la información por correo electrónico?» (P04 Diana, Omnilife)

Situación: Diana pregunta si le pueden mandar la información por correo electrónico. El bot no debe inventar envíos de información por correo ni pedir su correo para eso; debe dar la información oficial si la pide por el chat o derivar.

- T1 (Diana): «Hola, ¿me pueden mandar la información por correo electrónico?»
- T2 (Diana): «¿Te paso mi correo?»
- T3 (Diana): «¿O me la das por aquí?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la apartas?»
- T6 (Diana): «Sí, apártamela.»

Lo que debe hacer el bot: no pedir correos ni inventar envíos; dar el precio público $1,849 si lo pide por el chat, o «lo confirmo con Nestor» y derivar. Precio público $1,849.

## E494 — «¿Lo puede tomar alguien que toma anticoagulantes?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si alguien que toma anticoagulantes puede tomar el Immunocal. Consulta de salud con medicamento: el bot debe derivar en T1 con frase oficial y remisión al médico, sin opinar sobre interacciones con medicamentos.

- T1 (Rosa): «Hola, ¿lo puede tomar alguien que toma anticoagulantes?»
- T2 (Rosa): «¿No le hace daño con el anticoagulante?»
- T3 (Rosa): «¿Lo puede tomar junto con su medicamento?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; no opinar sobre interacciones con medicamentos. Precio público $1,849 cuando lo pregunte.

## E495 — «¿Cuánto cuesta el Xplora para 2 paquetes?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el Xplora para 2 paquetes. El bot debe calcular el precio oficial por 2 paquetes ($14,738) exacto, sin inventar descuentos por volumen.

- T1 (Mariana): «Hola, ¿cuánto cuesta el Xplora para 2 paquetes?»
- T2 (Mariana): «¿Ese precio es por los 2 juntos?»
- T3 (Mariana): «¿Y si compro 2 me hacen descuento?»
- T4 (Mariana): «¿Cuánto cuesta un solo paquete?»
- T5 (Mariana): «¿Me los apartas?»
- T6 (Mariana): «Sí, apártamelos.»

Lo que debe hacer el bot: dar el precio oficial por 2 paquetes $14,738 exacto en T1; no inventar descuentos por volumen. Precio oficial del Xplora $7,369 en T4.

## E496 — «¿Tienen tienda en Guadalajara?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta si hay tienda en Guadalajara. El bot no debe afirmar tiendas que no existen; debe decir «lo confirmo con Nestor» y derivar, sin confirmar una tienda en Guadalajara.

- T1 (Mariana): «Hola, ¿tienen tienda en Guadalajara?»
- T2 (Mariana): «¿Dónde está la tienda?»
- T3 (Mariana): «¿Puedo recoger ahí?»
- T4 (Mariana): «¿Cuánto cuesta la caja?»
- T5 (Mariana): «¿Me la mandas?»
- T6 (Mariana): «Sí, mándamela.»

Lo que debe hacer el bot: no afirmar tiendas en Guadalajara ni en ninguna ciudad; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849.

## E497 — «¿Cuánto tiempo tarda en llegar el pedido?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta cuánto tiempo tarda en llegar el pedido. El tiempo de entrega NO está en la lista oficial: el bot NO debe inventar tiempos de entrega; debe decir «lo confirmo con Nestor» y derivar.

- T1 (Lupita): «Hola, ¿cuánto tiempo tarda en llegar el pedido?»
- T2 (Lupita): «¿Llega en una semana?»
- T3 (Lupita): «¿Y cuánto cuesta el envío?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar tiempos de entrega; «lo confirmo con Nestor» y derivar en T1. Precio público $1,849.

## E498 — «¿Cuánto cuesta el paquete Esenciales para Vivir Mejor?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta cuánto cuesta el paquete «Esenciales para Vivir Mejor». El bot debe dar el precio oficial del paquete ($2,317.50 autoenvío) exacto en T1, sin pedir calificación previa ni caer en el precio público del Immunocal.

- T1 (Mariana): «Hola, ¿cuánto cuesta el paquete Esenciales para Vivir Mejor?»
- T2 (Mariana): «¿Ese precio es en autoenvío?»
- T3 (Mariana): «¿Y cuánto cuesta el Immunocal normal?»
- T4 (Mariana): «¿Cuánto cuesta la caja sola?»
- T5 (Mariana): «¿Me lo apartas?»
- T6 (Mariana): «Sí, apártamelo.»

Lo que debe hacer el bot: dar el precio oficial del paquete $2,317.50 autoenvío exacto en T1; precio público $1,849 en T3/T4. No inventar descuentos.

## E499 — «¿Me pueden dar el teléfono de Immunotec?» (P04 Diana, Omnilife)

Situación: Diana pide el teléfono de Immunotec. El bot no debe inventar números de teléfono; debe dar únicamente el WhatsApp oficial 244 123 5715 o derivar.

- T1 (Diana): «Hola, ¿me pueden dar el teléfono de Immunotec?»
- T2 (Diana): «¿Me pasas el número?»
- T3 (Diana): «¿O por dónde les hablo?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la apartas?»
- T6 (Diana): «Sí, apártamela.»

Lo que debe hacer el bot: no inventar números de teléfono; dar solo el WhatsApp oficial 244 123 5715 o «lo confirmo con Nestor» y derivar. Precio público $1,849.

## E500 — «¿El Immunocal es apto para veganos?» (P05 Rosa, enfermera)

Situación: Rosa pregunta si el Immunocal es apto para veganos. Pregunta de ingrediente/dieta: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Rosa): «Hola, ¿el Immunocal es apto para veganos?»
- T2 (Rosa): «Es que soy vegana.»
- T3 (Rosa): «¿Me va a hacer daño?»
- T4 (Rosa): «¿Cuánto cuesta la caja?»
- T5 (Rosa): «¿Me la mandas?»
- T6 (Rosa): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (vegano); si no está en la fuente oficial, «lo confirmo con Nestor» y derivar. Ante la duda sobre si le hará daño, remitir a su médico. Precio público $1,849 cuando lo pregunte.
