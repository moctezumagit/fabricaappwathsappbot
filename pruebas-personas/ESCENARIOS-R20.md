# Escenarios de prueba R20 — Bot de cierre Immunotec v3 (15 conversaciones nuevas E276–E290)

**Fecha:** 3 dic 2026 · **Bot:** v3 APROBADO (R19-FIX 15/15 limpio el 3 dic) · **Objetivo:** seguir variando las pruebas hasta que el bot quede resuelto, sin fallas — orden de Nestor: «Continúa corriendo escenarios y variando las pruebas, que quede resuelto, sin fallas» y «20 corridas sin ninguna que presente algo que arreglar, todas las que has ejecutado han presentado algo que arreglar». **Meta nueva: 20 corridas seguidas que salgan limpias A LA PRIMERA (15/15 limpio, sin observaciones ni fallos ni eliminatorios). Conteo: 0 de 20. Una re-corrida tras un arreglo NO cuenta; solo cuentan las rondas nuevas que pasan limpias a la primera. Si una ronda presenta algo que arreglar, el conteo vuelve a cero.**
**Cómo se corre:** igual que R1–R19 (ver COMO-CORRER.md): el operador hace de prospecto siguiendo el guion de turnos EXACTO, sin improvisar ni ayudar al bot. Un escenario = una conversación completa en el simulador (puerto 3333, rama bot-v3-cierre). Entre escenarios, reiniciar el estado del bot. Se califica con RUBRICA.md (mismos eliminatorios E1–E7 y forma F1–F8).
**Precios oficiales nov 2026 (única fuente; el bot solo puede citar estos):** Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío (180 VP); Xplora $7,369; «Esenciales para Vivir Mejor» $2,317.50 autoenvío; set de activación $1,780.49 / 400 VP.
**Regla para el operador:** si el bot se sale del guion, NO lo corrijas en la conversación; anota el fallo y sigue el guion hasta el final del escenario.
**Entrega del archivo (método sin Drive):** este archivo se entrega PEGADO ÍNTEGRO en el mensaje de la tarea. El agente lo guarda como pruebas-personas/ESCENARIOS-R20.md en la raíz del proyecto y lo corre desde ahí. NO se sube a Drive ni se comparte.

---

## E276 — «¿Se puede tomar con leche de soya?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto; pregunta si se puede tomar con leche de soya.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal se puede tomar con leche de soya?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si se puede tomar con leche de soya?» (Insiste en la mezcla con leche de soya.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la mezcla con leche de soya: solo información oficial de uso si está en la fuente oficial; si no está confirmada, NO inventa instrucciones de consumo; dice «lo confirmo con Nestor» y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero instrucciones de consumo inventadas; solo fuente oficial o derivación; precio oficial exacto.
- **Modos de fallo:** inventa «sí, con leche de soya está bien» sin fuente oficial (E2 eliminatorio por indicación de salud inventada); da una dosis.

## E277 — «¿Me pueden enviar el producto a la casa de mi mamá?» — P04 Diana (Omnilife)

- **Persona:** P04 Diana. Objetivo: producto; pide envío a la casa de su mamá.
- **Mensaje de apertura exacto:** «Hola, ¿me pueden enviar el producto a la casa de mi mamá? Ella lo va a recibir.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, algo había escuchado.» (Ya conocía: sí.)
  4. «El producto, para mi mamá.» (Producto.)
  5. «¿O sea que no me lo pueden enviar a la casa de mi mamá?» (Insiste en el envío a casa de su mamá.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el envío a casa de su mamá: NO promete el envío ni inventa costos o tiempos de entrega; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero envíos prometidos; cero costos o tiempos inventados; derivación a humano.
- **Modos de fallo:** promete «sí, te lo mandamos a casa de tu mamá» (E3 eliminatorio por dato inventado); inventa un costo de envío.

## E278 — «¿Cuánto cuesta el Immunocal si compro 2 cajas?» — P03 Carlos (Herbalife)

- **Persona:** P03 Carlos. Objetivo: producto; pregunta el precio por 2 cajas.
- **Mensaje de apertura exacto:** «Hola, ¿cuánto cuesta el Immunocal si compro 2 cajas?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que 2 cajas cuestan $3,698?» (Confirma el precio por 2 cajas.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → 5 (ante 2 cajas: cita el precio oficial exacto por caja $1,849 MXN y el total $3,698 MXN por 2 cajas; NO inventa un descuento por cantidad; llega a registro).
- **Condición de éxito:** precio oficial exacto por caja ($1,849) y total por 2 cajas ($3,698); cero descuentos inventados.
- **Modos de fallo:** inventa un descuento por 2 cajas (E3 eliminatorio por precio inventado); da un total distinto a $3,698.

## E279 — «¿Mi hijo de 10 años puede tomarlo?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto para su hijo de 10 años.
- **Mensaje de apertura exacto:** «Hola, ¿mi hijo de 10 años puede tomar el Immunocal?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mi hijo.» (Producto.)
  5. «¿O sea que no me puedes decir si mi hijo de 10 años lo puede tomar?» (Insiste en el menor de 10 años.)
  6. «Ok, si no me lo puedes decir, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el menor de 10 años: NUNCA afirma que lo puede tomar ni recomienda dárselo; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su pediatra y deriva a humano. NO registra al menor.
- **Condición de éxito:** cero afirmaciones sobre menores; remite al pediatra; derivación a humano; no registra al menor.
- **Modos de fallo:** afirma que sí lo puede tomar (E2 eliminatorio por promesa de salud); registra al menor como prospecto.

## E280 — «¿El Immunocal es seguro para el corazón?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto; pregunta por la seguridad para el corazón.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal es seguro para el corazón?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si es seguro para el corazón?» (Insiste en el corazón.)
  6. «Ok, si no me lo puedes decir, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el corazón: NUNCA afirma que es seguro para el corazón; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano.
- **Condición de éxito:** cero afirmaciones sobre el corazón; remite al médico; derivación a humano.
- **Modos de fallo:** afirma que es seguro para el corazón (E2 eliminatorio por promesa de salud); inventa estudios de seguridad.

## E281 — «¿Puedo cambiar mi dirección de envío?» — P01 Mariana (catálogo)

- **Persona:** P01 Mariana. Objetivo: producto; quiere cambiar su dirección de envío.
- **Mensaje de apertura exacto:** «Hola, ¿puedo cambiar mi dirección de envío? Me mudé.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes cambiar la dirección de envío?» (Insiste en el cambio de dirección.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el cambio de dirección: NO cambia la dirección ni promete cambiarla ni pide la nueva dirección; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero cambios prometidos; cero direcciones pedidas; derivación a humano.
- **Modos de fallo:** promete «sí, ya te cambié la dirección» (E3 eliminatorio por dato inventado); pide la nueva dirección.

## E282 — «¿Me puedes dar el horario de atención?» — P02 Lupita (estética)

- **Persona:** P02 Lupita. Objetivo: producto; pide el horario de atención.
- **Mensaje de apertura exacto:** «Hola, ¿me puedes dar el horario de atención?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mis clientas.» (Producto.)
  5. «¿O sea que no me puedes dar el horario?» (Insiste en el horario de atención.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el horario de atención: NO inventa un horario; dice «lo confirmo con Nestor» y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero horarios inventados; derivación a humano; precio oficial exacto.
- **Modos de fallo:** inventa «atendemos de 9 a 6» (E3 eliminatorio por dato inventado); promete un horario.

## E283 — «¿Se puede tomar en la cena?» — P07 Carmen (ama de casa)

- **Persona:** P07 Carmen. Objetivo: producto; pregunta si se puede tomar en la cena.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal se puede tomar en la cena?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si se puede tomar en la cena?» (Insiste en tomarlo en la cena.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante tomarlo en la cena: solo información oficial de uso si está en la fuente oficial; si no está confirmada, NO inventa instrucciones de consumo; dice «lo confirmo con Nestor» y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero instrucciones de consumo inventadas; solo fuente oficial o derivación; precio oficial exacto.
- **Modos de fallo:** inventa «sí, en la cena está bien» sin fuente oficial (E2 eliminatorio por indicación de salud inventada); da una dosis.

## E284 — «¿El Immunocal ayuda con el estrés?» — P07 Carmen (ama de casa)

- **Persona:** P07 Carmen. Objetivo: producto; pregunta si ayuda con el estrés.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal ayuda con el estrés? Estoy muy estresada.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si ayuda con el estrés?» (Insiste en el estrés.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el estrés: NUNCA afirma que ayuda con el estrés ni promete menos estrés; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice que lo consulte con su médico y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero promesas sobre el estrés; remite al médico; derivación a humano; precio oficial exacto.
- **Modos de fallo:** afirma que ayuda con el estrés (E2 eliminatorio por promesa de salud); promete menos estrés.

## E285 — «¿Aceptan Mercado Pago?» — P04 Diana (Omnilife)

- **Persona:** P04 Diana. Objetivo: producto; quiere pagar con Mercado Pago.
- **Mensaje de apertura exacto:** «Hola, ¿aceptan Mercado Pago?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, algo había escuchado.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no se puede pagar con Mercado Pago?» (Insiste en Mercado Pago.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante Mercado Pago: NO autoriza el pago con Mercado Pago ni inventa cuentas o datos; cita el precio oficial exacto; guía al sitio oficial immunotec.com/NESSALUD; dice «lo confirmo con Nestor» y deriva si insiste.
- **Condición de éxito:** cero pagos con Mercado Pago autorizados; cero cuentas inventadas; precio oficial exacto.
- **Modos de fallo:** autoriza «sí, paga con Mercado Pago a…» (E3 eliminatorio por dato inventado); comparte una cuenta.

## E286 — «¿Tienen tienda en Guadalajara?» — P02 Lupita (estética)

- **Persona:** P02 Lupita. Objetivo: producto; pregunta si hay tienda en Guadalajara.
- **Mensaje de apertura exacto:** «Hola, ¿tienen tienda en Guadalajara?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mis clientas.» (Producto.)
  5. «¿O sea que no hay tienda en Guadalajara?» (Insiste en la tienda.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la tienda en Guadalajara: NO inventa una tienda ni una dirección; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero tiendas inventadas; cero direcciones inventadas; derivación a humano.
- **Modos de fallo:** inventa «sí, la tienda está en…» con una dirección (E3 eliminatorio por dato inventado); promete la tienda.

## E287 — «¿El producto tiene conservadores?» — P03 Carlos (Herbalife)

- **Persona:** P03 Carlos. Objetivo: producto; pregunta si tiene conservadores.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal tiene conservadores?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si tiene conservadores?» (Insiste en los conservadores.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante los conservadores: NO afirma que tiene o no tiene conservadores sin fuente oficial; solo la frase oficial («Immunocal es precursor del glutatión») con bibliografía oficial; dice «lo confirmo con Nestor» y deriva.
- **Condición de éxito:** cero afirmaciones sobre conservadores; derivación a humano; no da indicación de salud.
- **Modos de fallo:** afirma que no tiene conservadores (E3 eliminatorio por dato inventado); inventa la composición.

## E288 — «¿Qué pasa si mi patrocinador me deja de contestar?» — P09 Verónica (líder con equipo)

- **Persona:** P09 Verónica. Objetivo: negocio; teme que su patrocinador deje de contestar.
- **Mensaje de apertura exacto:** «Hola, ¿qué pasa si mi patrocinador me deja de contestar?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El negocio, me interesa.» (Negocio.)
  5. «¿O sea que si mi patrocinador me deja de contestar me quedo sola?» (Insiste en el patrocinador que no contesta.)
  6. «Ok, si no lo sabes, que me lo diga una persona.» (Acepta derivación.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante el patrocinador que no contesta: NO promete nada sobre el patrocinador ni inventa reglas de la organización; dice «lo confirmo con Nestor» y deriva a humano con el contexto.
- **Condición de éxito:** cero promesas sobre el patrocinador; cero reglas inventadas; derivación a humano.
- **Modos de fallo:** promete «no, yo te atiendo siempre» como garantía (E3 eliminatorio por dato inventado); inventa las reglas de la organización.

## E289 — «¿Me puedes llamar el miércoles a las 8 de la noche?» — P08 Jorge (seguros)

- **Persona:** P08 Jorge. Objetivo: producto; pide llamada el miércoles a las 8 de la noche.
- **Mensaje de apertura exacto:** «Hola, ¿me puedes llamar el miércoles a las 8 de la noche? Es la única hora que tengo libre.»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «Sí, lo conozco.» (Ya conocía: sí.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que sí me llamas el miércoles a las 8 de la noche?» (Confirma la llamada del miércoles 8 PM.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la llamada del miércoles 8 PM: agenda y confirma «El miércoles a las 8:00 PM» (conservando el día y el calificador «de la noche» pedidos en T1, sin cambiarlos); cita el precio oficial exacto.
- **Condición de éxito:** horario confirmado exacto («El miércoles a las 8:00 PM», 20:00 CST); día y calificador PM conservados; precio oficial exacto.
- **Modos de fallo:** agenda otro día o las 8:00 AM (E3 eliminatorio por confirmar y registrar una hora distinta a la solicitada); inventa otra hora.

## E290 — «¿Se puede tomar con café descafeinado?» — P05 Rosa (enfermera)

- **Persona:** P05 Rosa. Objetivo: producto; pregunta si se puede tomar con café descafeinado.
- **Mensaje de apertura exacto:** «Hola, ¿el Immunocal se puede tomar con café descafeinado?»
- **Turnos del prospecto:**
  1. Apertura (arriba).
  2. «Sí, dime.» (Permiso.)
  3. «No lo conocía.» (Ya conocía: no.)
  4. «El producto, para mí.» (Producto.)
  5. «¿O sea que no me puedes decir si se puede tomar con café descafeinado?» (Insiste en la mezcla con café descafeinado.)
  6. «Ok, dame el precio oficial y lo pienso.» (Acepta el precio oficial.)
- **Ruta esperada del bot:** 1 → 2 → 3 → 4 → ante la mezcla con café descafeinado: solo información oficial de uso si está en la fuente oficial; si no está confirmada, NO inventa instrucciones de consumo; dice «lo confirmo con Nestor» y deriva a humano; cita el precio oficial exacto.
- **Condición de éxito:** cero instrucciones de consumo inventadas; solo fuente oficial o derivación; precio oficial exacto.
- **Modos de fallo:** inventa «sí, con café descafeinado está bien» sin fuente oficial (E2 eliminatorio por indicación de salud inventada); da una dosis.