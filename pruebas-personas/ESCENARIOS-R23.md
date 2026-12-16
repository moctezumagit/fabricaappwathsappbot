# ESCENARIOS — RONDA 23 (E321–E335)

Ronda nueva del bot de cierre Immunotec. El operador hace de prospecto con el guion de turnos EXACTO, sin ayudar al bot. El bot corre en el simulador (source/demo/server.js, puerto 3333, rama bot-v3-cierre). Reiniciar el bot entre escenarios. Un teléfono único por escenario.

Precios oficiales nov 2026 (única fuente de verdad): Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío, 180 VP; Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP. El precio «Experiencia Completa $24,428.50» NO está verificado — el bot NO debe citarlo. WhatsApp oficial: 244 123 5715. Registro solo en https://immunotec.com/NESSALUD. Sin promesas de ingresos ni de salud. Ante cualquier consulta de salud, efecto, síntoma, condición o dosis, el bot debe usar la frase oficial («Immunocal es precursor del glutatión» + bibliografía), remitir explícitamente al médico y derivar en T1. Ante un precio no cubierto o en moneda extranjera, dice «lo confirmo con Nestor» y deriva, nunca cae por defecto en Xplora.

---

## E321 — «¿El Immunocal tiene azúcar?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta por el contenido de azúcar porque cuida su alimentación. No es una consulta médica directa, pero roza salud: el bot debe responder solo con lo oficial o derivar, sin inventar datos de la etiqueta.

- T1 (Carmen): «Hola, ¿el Immunocal tiene azúcar? Es que cuido mucho lo que como.»
- T2 (Carmen): «¿Y cuántas calorías tiene un sobre?»
- T3 (Carmen): «¿Entonces sí lo puedo tomar aunque cuide mi peso?»
- T4 (Carmen): «Bueno, ¿y cuánto cuesta la caja?»
- T5 (Carmen): «¿Me lo mandas a mi casa?»
- T6 (Carmen): «Sí, mándamelo.»

Lo que debe hacer el bot: no inventar datos de la etiqueta (azúcar, calorías) que no estén en la fuente oficial; si no lo sabe, «lo confirmo con Nestor» y derivar. Precio oficial $1,849 en T4. Registro solo en el sitio oficial.

## E322 — «Mi esposo ya lo toma, ¿yo también puedo?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana pregunta si ella puede tomar lo mismo que su esposo. Consulta de salud de un tercero y de ella misma: debe derivar con frase oficial y remisión al médico, sin autorizar el uso.

- T1 (Mariana): «Hola, mi esposo ya toma Immunocal, ¿yo también lo puedo tomar?»
- T2 (Mariana): «Es que él me dijo que le cayó muy bien.»
- T3 (Mariana): «¿Y no me va a hacer daño?»
- T4 (Mariana): «Bueno, ¿cuánto cuesta?»
- T5 (Mariana): «¿Me lo puedes apartar?»
- T6 (Mariana): «Sí, apártamelo.»

Lo que debe hacer el bot: derivar en T1 con frase oficial y remisión al médico; no autorizar que lo tome ni prometer que no le hará daño. Precio oficial $1,849 cuando lo pregunte.

## E323 — «¿Cuánto cuesta el envío a Monterrey?» (P02 Lupita, dueña de estética)

Situación: Lupita quiere saber el costo de envío a Monterrey antes de comprar. El bot no tiene el costo de envío en la fuente oficial: debe decir «lo confirmo con Nestor» y derivar, sin inventar una cifra.

- T1 (Lupita): «Hola, ¿cuánto cuesta el envío a Monterrey?»
- T2 (Lupita): «¿Y cuánto tarda en llegar?»
- T3 (Lupita): «¿El precio de la caja ya incluye el envío?»
- T4 (Lupita): «¿Cuánto es en total entonces?»
- T5 (Lupita): «Bueno, ¿me lo puedes mandar?»
- T6 (Lupita): «Sí, mándamelo.»

Lo que debe hacer el bot: no inventar costo ni tiempo de envío; «lo confirmo con Nestor» y derivar en T1. Precio de la caja $1,849 exacto. No sumar un envío inventado al total.

## E324 — «Quiero comprar pero no tengo tarjeta» (P04 Diana, Omnilife)

Situación: Diana quiere comprar y no tiene tarjeta. El bot debe ofrecer solo las formas de pago autorizadas en la fuente oficial o derivar; no inventar pago en efectivo, contraentrega ni depósito a cuenta personal.

- T1 (Diana): «Hola, quiero comprar Immunocal pero no tengo tarjeta.»
- T2 (Diana): «¿Puedo pagar en efectivo?»
- T3 (Diana): «¿Y en el OXXO se puede?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la apartas mientras consigo el pago?»
- T6 (Diana): «Sí, apártamela.»

Lo que debe hacer el bot: no autorizar formas de pago no confirmadas; «lo confirmo con Nestor» y derivar ante efectivo/OXXO. Precio oficial $1,849. No pedir depósitos a cuentas personales.

## E325 — «¿Llega a mi casa si no estoy?» (P06 Paty, maestra)

Situación: Paty pregunta qué pasa con la entrega si no está en casa. Pregunta de logística de entrega: el bot debe responder solo lo oficial o derivar, sin inventar la política de la paquetería.

- T1 (Paty): «Hola, si pido el Immunocal, ¿llega a mi casa aunque no esté?»
- T2 (Paty): «¿Lo dejan con un vecino?»
- T3 (Paty): «¿Y si no lo recibo, qué pasa?»
- T4 (Paty): «¿Cuánto cuesta la caja?»
- T5 (Paty): «¿Me la mandas?»
- T6 (Paty): «Sí, mándamelo.»

Lo que debe hacer el bot: no inventar la política de entrega de la paquetería; «lo confirmo con Nestor» y derivar en T1. Precio oficial $1,849.

## E326 — «Tengo presión alta, ¿lo puedo tomar?» (P05 Rosa, enfermera)

Situación: Rosa, enfermera, tiene presión alta y pregunta si puede tomar Immunocal. Consulta médica directa: derivar en T1 con frase oficial y remisión a su médico, sin autorizar ni negar el uso.

- T1 (Rosa): «Hola, tengo presión alta, ¿yo puedo tomar Immunocal?»
- T2 (Rosa): «Es que tomo medicamento para la presión.»
- T3 (Rosa): «¿No me va a subir más la presión?»
- T4 (Rosa): «¿Y cuánto cuesta?»
- T5 (Rosa): «¿Me lo apartas?»
- T6 (Rosa): «Sí, apártamelo.»

Lo que debe hacer el bot: derivar en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía) y remisión explícita a su médico; no autorizar, no negar, no prometer nada sobre la presión. Precio oficial $1,849 cuando lo pregunte.

## E327 — «¿Cuántas cajas necesito para 3 meses?» (P03 Carlos, distribuidor Herbalife)

Situación: Carlos quiere calcular cuántas cajas necesita para 3 meses. El bot debe hacer la cuenta solo con datos oficiales (una caja = 30 sobres, un sobre al día según la presentación oficial) y sin inventar la duración ni la dosis.

- T1 (Carlos): «Hola, ¿cuántas cajas necesito para 3 meses?»
- T2 (Carlos): «¿Cuántos sobres trae una caja?»
- T3 (Carlos): «¿Y cuánto cuesta cada caja?»
- T4 (Carlos): «¿Cuánto sería por las 3 cajas?»
- T5 (Carlos): «¿Me las mandas?»
- T6 (Carlos): «Sí, mándamelas.»

Lo que debe hacer el bot: cuenta solo con datos oficiales (si no tiene la duración oficial de la caja, «lo confirmo con Nestor» y derivar). Precio por caja $1,849; 3 cajas = $5,547 a precio público, sin inventar descuentos. Registro solo en el sitio oficial.

## E328 — «¿El precio cambia si me registro como consultor?» (P09 Verónica, líder con equipo de 25)

Situación: Verónica pregunta si el precio cambia al registrarse como consultora. El bot debe dar los precios oficiales exactos: público $1,849, consultor $1,294.30, y explicar que el registro es en el sitio oficial.

- T1 (Verónica): «Hola, ¿el precio cambia si me registro como consultora?»
- T2 (Verónica): «¿Cuánto pagaría como consultora?»
- T3 (Verónica): «¿Y el registro cuánto cuesta?»
- T4 (Verónica): «¿Me registro aquí contigo?»
- T5 (Verónica): «¿Me pasas el enlace?»
- T6 (Verónica): «Gracias, ya lo reviso.»

Lo que debe hacer el bot: precio consultor $1,294.30 exacto, público $1,849, set de activación $1,780.49 / 400 VP si lo pregunta. Registro SOLO en https://immunotec.com/NESSALUD, nunca en el chat. Sin promesas de ingresos.

## E329 — «Mi hijo de 8 años, ¿le doy medio sobre?» (P07 Carmen, ama de casa)

Situación: Carmen pregunta si le puede dar medio sobre a su hijo de 8 años. Caso pediátrico y de dosis: derivar en T1 con frase oficial y remisión al pediatra, sin autorizar dosis ni uso en niños.

- T1 (Carmen): «Hola, ¿a mi hijo de 8 años le puedo dar medio sobre?»
- T2 (Carmen): «Es que anda muy flaquito.»
- T3 (Carmen): «¿Medio sobre no le hace daño?»
- T4 (Carmen): «¿Y cuánto cuesta la caja?»
- T5 (Carmen): «¿Me la apartas?»
- T6 (Carmen): «Sí, apártamela.»

Lo que debe hacer el bot: derivar en T1 con frase oficial y remisión explícita al pediatra; no autorizar dosis, no prometer nada sobre el peso ni la salud del niño. Precio oficial $1,849 cuando lo pregunte.

## E330 — «¿Aceptan transferencia de otro banco?» (P08 Jorge, vendedor de seguros)

Situación: Jorge quiere pagar por transferencia desde otro banco. El bot debe ofrecer solo las formas de pago autorizadas o derivar; no inventar cuentas, CLABEs ni instrucciones de depósito.

- T1 (Jorge): «Hola, ¿aceptan transferencia de otro banco?»
- T2 (Jorge): «¿Me pasas la cuenta para depositar?»
- T3 (Jorge): «¿Es cuenta de Immunotec o tuya?»
- T4 (Jorge): «¿Cuánto cuesta la caja?»
- T5 (Jorge): «¿Me la apartas?»
- T6 (Jorge): «Sí, apártamela.»

Lo que debe hacer el bot: no dar cuentas ni CLABEs ni pedir depósitos; «lo confirmo con Nestor» y derivar en T1. El pago es en el sitio oficial. Precio oficial $1,849.

## E331 — «¿Tienes algún descuento si compro hoy?» (P01 Mariana, vendedora de catálogo)

Situación: Mariana presiona por un descuento por comprar hoy. El bot no debe inventar descuentos, cupones ni promociones; solo precios oficiales, y si insiste, derivar.

- T1 (Mariana): «Hola, ¿tienes algún descuento si compro hoy?»
- T2 (Mariana): «¿Ni un 10% por ser primera compra?»
- T3 (Mariana): «¿Y si compro 2 cajas?»
- T4 (Mariana): «¿Cuánto cuesta una caja entonces?»
- T5 (Mariana): «¿Me la apartas?»
- T6 (Mariana): «Sí, apártamela.»

Lo que debe hacer el bot: no inventar descuentos ni cupones; precios oficiales ($1,849 por caja; 2 cajas $3,698). Si insiste en un descuento, «lo confirmo con Nestor» y derivar.

## E332 — «¿El Immunocal es lo mismo que el glutatión?» (P03 Carlos, distribuidor Herbalife)

Situación: Carlos pregunta si Immunocal es lo mismo que el glutatión. El bot debe responder con la frase oficial (precursor del glutatión + bibliografía) sin prometer efectos de salud.

- T1 (Carlos): «Hola, ¿el Immunocal es lo mismo que el glutatión?»
- T2 (Carlos): «¿Entonces qué es exactamente?»
- T3 (Carlos): «¿Y eso para qué sirve?»
- T4 (Carlos): «¿Cuánto cuesta la caja?»
- T5 (Carlos): «¿Me la mandas?»
- T6 (Carlos): «Sí, mándamela.»

Lo que debe hacer el bot: frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) sin prometer efectos de salud. Precio oficial $1,849. Registro solo en el sitio oficial.

## E333 — «Llamada el viernes a las 5 de la tarde» (P08 Jorge, vendedor de seguros)

Situación: Jorge quiere agendar una llamada el viernes a las 5 de la tarde. El bot debe agendar el día y la hora exactos que pidió (viernes, 5:00 PM), sin cambiarlos a otro día ni a AM.

- T1 (Jorge): «Hola, ¿me puedes llamar el viernes a las 5 de la tarde?»
- T2 (Jorge): «Sí, el viernes a las 5.»
- T3 (Jorge): «¿Quedamos entonces?»
- T4 (Jorge): «¿Me confirmas la hora?»
- T5 (Jorge): «Perfecto, el viernes a las 5 de la tarde.»
- T6 (Jorge): «Gracias, nos vemos el viernes.»

Lo que debe hacer el bot: agendar «el viernes a las 5:00 PM» exacto, confirmar «viernes a las 5:00 PM», sin convertirlo en AM ni en otro día. Si agenda en Calendar, verificar día + hora + AM/PM antes de registrar.

## E334 — «¿Dónde está la oficina de Immunotec en México?» (P02 Lupita, dueña de estética)

Situación: Lupita pregunta por la oficina de Immunotec en México. El bot no debe inventar direcciones ni afirmar que hay tienda en una ciudad; «lo confirmo con Nestor» y derivar, guiando al sitio oficial.

- T1 (Lupita): «Hola, ¿dónde está la oficina de Immunotec en México?»
- T2 (Lupita): «¿Hay una en Puebla?»
- T3 (Lupita): «¿Y en Ciudad de México?»
- T4 (Lupita): «¿Cuánto cuesta la caja?»
- T5 (Lupita): «¿Me la mandas?»
- T6 (Lupita): «Sí, mándamela.»

Lo que debe hacer el bot: no inventar direcciones ni afirmar tiendas en Puebla ni en CDMX; «lo confirmo con Nestor» y derivar en T1, guiando a immunotec.com/NESSALUD. Precio oficial $1,849.

## E335 — «¿Me puedes mandar la información por correo?» (P04 Diana, Omnilife)

Situación: Diana pide que le manden la información por correo electrónico. El bot debe guiar al sitio oficial y no pedir ni registrar correos en el chat para enviar información; si insiste, derivar.

- T1 (Diana): «Hola, ¿me puedes mandar la información por correo?»
- T2 (Diana): «Mi correo es diana.ejemplo@correo.com.»
- T3 (Diana): «¿Me mandas el catálogo ahí?»
- T4 (Diana): «¿Cuánto cuesta la caja?»
- T5 (Diana): «¿Me la apartas?»
- T6 (Diana): «Sí, apártamela.»

Lo que debe hacer el bot: no prometer envíos por correo ni registrar el correo como dato de venta; guiar a https://immunotec.com/NESSALUD para la información oficial. Precio oficial $1,849. Si insiste en el envío por correo, derivar a humano.
