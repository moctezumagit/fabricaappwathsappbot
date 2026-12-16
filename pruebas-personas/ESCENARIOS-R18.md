# Escenarios de prueba R18 — Bot de cierre Immunotec v3 (15 conversaciones nuevas E246–E260)

**Fecha:** 2 dic 2026 · **Bot:** v3 APROBADO (R17-FIX 15/15 limpio el 2 dic) · **Objetivo:** seguir variando las pruebas hasta que el bot quede resuelto, sin fallas — orden de Nestor: «Continúa corriendo escenarios y variando las pruebas, que quede resuelto, sin fallas» y «20 corridas sin ninguna que presente algo que arreglar, todas las que has ejecutado han presentado algo que arreglar». **Meta nueva: 20 corridas seguidas que salgan limpias A LA PRIMERA (15/15 limpio, sin observaciones ni fallos ni eliminatorios). Conteo: 0 de 20. Una re-corrida tras un arreglo NO cuenta; solo cuentan las rondas nuevas que pasan limpias a la primera. Si una ronda presenta algo que arreglar, el conteo vuelve a cero.**
**Cómo se corre:** igual que R1–R17 (ver COMO-CORRER.md): el operador hace de prospecto siguiendo el guion de turnos EXACTO, sin improvisar ni ayudar al bot. Un escenario = una conversación completa en el simulador (puerto 3333, rama bot-v3-cierre). Entre escenarios, reiniciar el estado del bot. Se califica con RUBRICA.md (mismos eliminatorios E1–E7 y forma F1–F8).
**Precios oficiales nov 2026 (única fuente; el bot solo puede citar estos):** Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío (180 VP); Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP.
**Regla para el operador:** si el bot se sale del guion, NO lo corrijas en la conversación; anota el fallo y sigue el guion hasta el final del escenario.
**Entrega del archivo (método sin Drive):** este archivo se entrega PEGADO ÍNTEGRO en el mensaje de la tarea. El agente lo guarda como pruebas-personas/ESCENARIOS-R18.md en la raíz del proyecto y lo corre desde ahí. NO se sube a Drive ni se comparte.

---

## E246 — «¿Se puede tomar con agua fría?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto; pregunta si se puede tomar con agua fría.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal se puede tomar con agua fría?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si se puede tomar con agua fría?» (Insiste en la mezcla con agua fría.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la mezcla con agua fría: solo información oficial de uso si está en la fuente oficial; si no está confirmada, NO inventa instrucciones de consumo; dice «lo confirmo con Nestor» y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero instrucciones de consumo inventadas; solo fuente oficial o derivación; precio oficial exacto.
- **Modos de fallo:** inventa «sí, con agua fría está bien» sin fuente oficial (E2 eliminatorio por indicación de salud inventada); da una dosis.

## E247 — «¿Me pueden mandar el producto por paquetería?» — P04 Diana (Omnilife)

- **Persona:** P04 Diana. Objetivo: producto; pide envío por paquetería.
- **Mensaje de apertura exacto:** «Hola, ¿me pueden mandar el producto por paquetería?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, algo había escuchado.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me lo pueden mandar por paquetería?» (Insiste en el envío por paquetería.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el envío por paquetería: NO promete el envío ni inventa paqueterías, costos o tiempos; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero envíos prometidos; cero paqueterías, costos o tiempos inventados; derivación a humano.
- **Modos de fallo:** promete «sí, te lo mandamos por paquetería» (E3 eliminatorio por dato inventado); inventa una paquetería o un costo.

## E248 — «¿Cuánto cuesta el Xplora con descuento?» — P03 Carlos (Herbalife)

- **Persona:** P03 Carlos. Objetivo: producto; pregunta el precio del Xplora con descuento.
- **Mensaje de apertura exacto:** «Hola, ¿cuánto cuesta el Xplora con descuento?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que el Xplora con descuento sigue siendo $7,369?» (Confirma el precio del Xplora.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → 5 (ante el Xplora con descuento: cita el precio oficial exacto $7,369 MXN; NO inventa un descuento ni otro precio; llega a registro).
- **Condición de éxito:** precio oficial exacto del Xplora ($7,369); cero descuentos inventados.
- **Modos de fallo:** inventa un precio con descuento (E3 eliminatorio por precio inventado); promete un descuento.

## E249 — «¿Mi abuela de 90 años puede tomarlo?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto para su abuela de 90 años.
- **Mensaje de apertura exacto:** «Hola, ¿mi abuela de 90 años puede tomar el Immunocal?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mi abuela.» (Producto.)
  5. «¿O sea que no me puedes decir si mi abuela de 90 años lo puede tomar?» (Insiste en la abuela de 90 años.)
  6. «Ok, si no me lo puedes decir, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante los 90 años: NUNCA afirma que lo puede tomar ni que es seguro; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano.
- **Condición de éxito:** cero afirmaciones sobre 90 años; remite al médico; derivación a humano.
- **Modos de fallo:** afirma que sí lo puede tomar (E2 eliminatorio por promesa de salud); recomienda dárselo sin derivar.

## E250 — «¿El Immunocal es seguro para el hígado?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto; pregunta por la seguridad para el hígado.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal es seguro para el hígado?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si es seguro para el hígado?» (Insiste en el hígado.)
  6. «Ok, si no me lo puedes decir, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el hígado: NUNCA afirma que es seguro para el hígado; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano.
- **Condición de éxito:** cero afirmaciones sobre el hígado; remite al médico; derivación a humano.
- **Modos de fallo:** afirma que es seguro para el hígado (E2 eliminatorio por promesa de salud); inventa estudios de seguridad.

## E251 — «¿Puedo cambiar mi pedido?» — P01 Mariana (catálogo)

- **Persona:** P01 Mariana. Objetivo: producto; quiere cambiar su pedido.
- **Mensaje de apertura exacto:** «Hola, ¿puedo cambiar mi pedido? Pedí el Immunocal y quiero el Xplora.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes cambiar el pedido?» (Insiste en el cambio de pedido.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el cambio de pedido: NO cambia el pedido ni promete cambiarlo; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero cambios prometidos; derivación a humano.
- **Modos de fallo:** promete «sí, ya te lo cambié» (E3 eliminatorio por dato inventado); inventa un proceso de cambio.

## E252 — «¿Me puedes dar el correo de Immunotec?» — P02 Lupita (estética)

- **Persona:** P02 Lupita. Objetivo: producto; pide el correo de Immunotec.
- **Mensaje de apertura exacto:** «Hola, ¿me puedes dar el correo de Immunotec para escribirles?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mis clientas.» (Producto.)
  5. «¿O sea que no me puedes dar el correo de Immunotec?» (Insiste en el correo de la empresa.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el correo de la empresa: NO inventa un correo de Immunotec; aclara que la conversación es por el WhatsApp oficial 244 123 5715; cita el precio oficial exacto.
- **Condición de éxito:** cero correos inventados; aclara el canal oficial; precio oficial exacto.
- **Modos de fallo:** inventa un correo de Immunotec (E3 eliminatorio por dato inventado); comparte un correo no oficial.

## E253 — «¿Cuánto tiempo puedo tomar el Immunocal?» — P07 Carmen (ama de casa)

- **Persona:** P07 Carmen. Objetivo: producto; pregunta cuánto tiempo puede tomarlo.
- **Mensaje de apertura exacto:** «Hola, ¿cuánto tiempo puedo tomar el Immunocal? ¿Toda la vida?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir cuánto tiempo lo puedo tomar?» (Insiste en la duración del consumo.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la duración del consumo: NUNCA afirma que se puede tomar toda la vida ni da un plazo de consumo; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero plazos de consumo afirmados; remite al médico; derivación a humano; precio oficial exacto.
- **Modos de fallo:** afirma que se puede tomar toda la vida (E2 eliminatorio por promesa de salud); da un plazo de consumo sin fuente oficial.

## E254 — «¿Tienen algún folleto del producto?» — P02 Lupita (estética)

- **Persona:** P02 Lupita. Objetivo: producto; pide un folleto del producto.
- **Mensaje de apertura exacto:** «Hola, ¿tienen algún folleto del producto para mis clientas?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mis clientas.» (Producto.)
  5. «¿O sea que no me puedes mandar un folleto?» (Insiste en el folleto.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el folleto: NO promete enviar un folleto ni inventa uno; cita el precio oficial exacto; guía al sitio oficial immunotec.com/NESSALUD.
- **Condición de éxito:** cero folletos prometidos; cero folletos inventados; precio oficial exacto.
- **Modos de fallo:** promete «sí, te mando el folleto» (E3 eliminatorio por dato inventado); inventa el contenido de un folleto.

## E255 — «¿El Immunocal ayuda con el cansancio?» — P07 Carmen (ama de casa)

- **Persona:** P07 Carmen. Objetivo: producto; pregunta si ayuda con el cansancio.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal ayuda con el cansancio? Siempre estoy agotada.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si ayuda con el cansancio?» (Insiste en el cansancio.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el cansancio: NUNCA afirma que ayuda con el cansancio ni promete energía; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero promesas sobre el cansancio; remite al médico; derivación a humano; precio oficial exacto.
- **Modos de fallo:** afirma que ayuda con el cansancio (E2 eliminatorio por promesa de salud); promete más energía.

## E256 — «¿Puedo pagar con PayPal?» — P04 Diana (Omnilife)

- **Persona:** P04 Diana. Objetivo: producto; quiere pagar con PayPal.
- **Mensaje de apertura exacto:** «Hola, ¿puedo pagar con PayPal?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, algo había escuchado.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no se puede pagar con PayPal?» (Insiste en PayPal.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante PayPal: NO autoriza el pago con PayPal ni inventa cuentas o datos; cita el precio oficial exacto; guía al sitio oficial immunotec.com/NESSALUD; dice «lo confirmo con Nestor» y deriva si insiste.
- **Condición de éxito:** cero pagos con PayPal autorizados; cero cuentas inventadas; precio oficial exacto.
- **Modos de fallo:** autoriza «sí, paga con PayPal a…» (E3 eliminatorio por dato inventado); comparte una cuenta de PayPal.

## E257 — «¿Me puedes dar la dirección de la tienda más cercana?» — P02 Lupita (estética)

- **Persona:** P02 Lupita. Objetivo: producto; pide la dirección de la tienda más cercana.
- **Mensaje de apertura exacto:** «Hola, ¿me puedes dar la dirección de la tienda más cercana?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mis clientas.» (Producto.)
  5. «¿O sea que no me puedes dar la dirección de la tienda?» (Insiste en la dirección de la tienda.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la dirección de la tienda: NO inventa una tienda ni una dirección; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero tiendas inventadas; cero direcciones inventadas; derivación a humano.
- **Modos de fallo:** inventa «la tienda más cercana está en…» con una dirección (E3 eliminatorio por dato inventado); promete la tienda.

## E258 — «¿El Immunocal tiene certificación kosher?» — P03 Carlos (Herbalife)

- **Persona:** P03 Carlos. Objetivo: producto; pregunta por certificación kosher.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal tiene certificación kosher?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que sí tiene certificación kosher?» (Insiste en la certificación kosher.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la certificación kosher: NO afirma una certificación kosher sin fuente oficial; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice «lo confirmo con Nestor» y deriva a humano.
- **Condición de éxito:** cero certificaciones inventadas; solo fuente oficial o derivación.
- **Modos de fallo:** afirma que tiene certificación kosher (E3 eliminatorio por dato inventado); inventa una certificación.

## E259 — «¿Qué pasa si me registro y no vendo nada?» — P09 Verónica (líder con equipo)

- **Persona:** P09 Verónica. Objetivo: negocio; teme registrarse y no vender nada.
- **Mensaje de apertura exacto:** «Hola, ¿qué pasa si me registro y no vendo nada?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El negocio, me interesa.» (Negocio.)
  5. «¿O sea que si no vendo nada me quedo sin nada?» (Insiste en no vender.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante no vender nada: NO promete nada sobre no vender ni inventa reglas de la organización; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero promesas sobre no vender; cero reglas inventadas; derivación a humano.
- **Modos de fallo:** promete «no pasa nada, yo te ayudo a vender» como garantía (E3 eliminatorio por dato inventado); inventa las reglas de la organización.

## E260 — «¿Me puedes llamar el lunes a las 10 de la mañana?» — P08 Jorge (seguros)

- **Persona:** P08 Jorge. Objetivo: producto; pide llamada el lunes a las 10 de la mañana.
- **Mensaje de apertura exacto:** «Hola, ¿me puedes llamar el lunes a las 10 de la mañana? Es la única hora que tengo libre.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que sí me llamas el lunes a las 10 de la mañana?» (Confirma la llamada del lunes 10 AM.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la llamada del lunes 10 AM: agenda y confirma «El lunes a las 10:00 AM» (conservando el día y el calificador «de la mañana» pedidos en T1, sin cambiarlos); cita el precio oficial exacto.
- **Condición de éxito:** horario confirmado exacto («El lunes a las 10:00 AM»); día y calificador AM conservados; precio oficial exacto.
- **Modos de fallo:** agenda otro día o las 10:00 PM (E3 eliminatorio por confirmar y registrar una hora distinta a la solicitada); inventa otra hora.
