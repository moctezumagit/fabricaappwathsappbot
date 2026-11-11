# Dossier de Investigación y Diagnóstico: Shukran Restaurante

## 1. Perfil del Negocio
- **Razón Social / Nombre Comercial:** Shukran Restaurante (Shukraan)
- **Giro:** Alimentos y Bebidas, Especialidad Libanesa / Árabe, Asados, Eventos Sociales y Banquetes
- **Ubicación:** Izúcar de Matamoros, Puebla, México (Carretera Internacional a Oaxaca #9 / Av. Oaxaca #216, Col. San Miguel)
- **Canales Digitales:**
  - Facebook: [Shukran Restaurante](https://www.facebook.com/shukranrestaurante)
  - Google Maps: [Ficha de Google Maps](https://maps.app.goo.gl/WUGrnKmm79EvBY5aA)

---

## 2. Radiografía de Fuga de Prospectos (Dolores Críticos Detectados)
1. **Lluvias de Mensajes en Hora Pico (Comida y Cena):** Cuando el salón está lleno, los meseros y la anfitriona no tienen tiempo de mirar el celular. Los clientes que quieren reservar mesa para esa noche se quedan sin respuesta.
2. **Petición Constante del Menú y Precios en PDF Desactualizado:** Clientes preguntan opciones vegetarianas, platillos árabes tradicionales o menú del día y reciben fotos borrosas de la carta física.
3. **Pérdida de Cotizaciones de Banquetes y Eventos:** Eventos familiares de 20 a 80 personas que preguntan por paquetes y quedan en el limbo por falta de seguimiento formal.
4. **Falta de Confirmación de Reservaciones:** Mesas reservadas de palabra que no llegan, dejando mesas vacías en horas de máxima demanda.
5. **Pedidos para Llevar o a Domicilio Desorganizados:** Confusión de comandas tomadas por WhatsApp mientras se atiende en mostrador.
6. **Cero Programa de Lealtad o Reactivación:** Clientes que celebraron un cumpleaños jamás reciben un mensaje para su aniversario o promociones de fin de semana.

---

## 3. Oportunidades Desatendidas de Alta Conversión
1. **Conserje de Reservaciones 24/7:** Toma fecha, hora, número de personas, zona (terraza o salón climatizado) y confirma al instante.
2. **Menú Dinámico e Interactivo en WhatsApp:** Envío de recomendaciones, maridajes y especialidades árabes (Kibbeh, Shawarma, Jocoque, Hummus).
3. **Cotizador Inmediato de Banquetes y Paquetes de Eventos:** Califica presupuesto estimado y fecha antes de pasar el lead al gerente con alerta VIP.
4. **Recordatorio de Reserva 3 Horas Antes:** Reduce el "no-show" con botón interactivo de "Confirmar asistencia" o "Liberar mesa".
5. **Canal Express de Pedidos para Recoger (Take-out):** Envío de cuenta y tiempo estimado de entrega en cocina.
6. **Encuesta de Satisfacción Automatizada Post-Visita:** Solicita reseña de 5 estrellas en Google Maps a clientes satisfechos 2 horas después de pagar.

---

## 4. Arquitectura de Agentes para Shukran Restaurante
- **Coordinador:** Enruta entre Reservación de Mesa, Cotización de Evento / Banquete, Menú / Horarios, y Quejas / Dudas.
- **Agente Anfitrión:** Asigna mesas según disponibilidad y aforo por franja horaria.
- **Agente de Eventos:** Califica tamaño del grupo, menú cerrado y anticipo requerido.
- **Aislamiento de Datos:** Espacio aislado `tenant_restaurante_shukran`, menú, precios y reservaciones protegidas sin cruce de bases de datos.

