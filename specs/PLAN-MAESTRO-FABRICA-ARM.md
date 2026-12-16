# 🏭 PLAN MAESTRO: FÁBRICA DE AGENTES ARM PARA WHATSAPP
## Servicio Productizado de Alta Conversión • De 3 a 50 Clientes • Arquitectura Multi-Tenant

> **Documento Maestro de Arquitectura y Negocio**  
> Guardado para persistencia operativa ante reinicios de máquina y continuidad de sesiones.

---

## 🎯 1. Principio Operativo y Oferta Irresistible

### La Máquina de Servicio Productizado (No Agencia Artesanal)
- **La Promesa al Cliente:** *"Dejas de perder prospectos en la noche y fines de semana. En 10 días tu WhatsApp contesta en menos de 90 segundos, califica el interés y deja la cita bloqueada en tu calendario con recordatorio anti-inasistencia. Precio cerrado. Llave en mano: tú no aprendes ninguna herramienta."*
- **Estrategia Comercial (Caballo de Troya):** Vender el **Diagnóstico de Fuga de Ingresos por Lentitud en WhatsApp** (Mystery Shopper nocturno en Google Maps).

---

## 🏗️ 2. Arquitectura Multi-Agente Determinística (Regla 10/90)

```mermaid
flowchart TD
    Inbound["📱 Mensaje WhatsApp Cliente"] --> Webhook["Gateway Webhook (Meta API)"]
    Webhook --> TenantRouter["🛡️ Router Multi-Tenant & Validador de Token"]
    
    subgraph IsolatedTenant["Namespace Aislado: tenant_pima / tenant_dental / tenant_shukran"]
        TenantRouter --> Coord["🧠 Agente Coordinador (Triaje de Intención)"]
        Coord -->|"Cotización / Urgencia"| Qual["🎯 Agente Calificador (Filtro BANT)"]
        Coord -->|"Agendar Cita"| Sched["📅 Agente Agendador (Google Calendar API)"]
        Coord -->|"Menú / Precios / FAQ"| FAQ["📖 Agente RAG (Base de Conocimiento)"]
        
        Qual --> CRM["📊 Agente Sincronizador CRM / Sheets"]
        Sched --> CRM
    end
    
    CRM --> Outbound["📲 Confirmación Automática al Cliente & Alerta al Dueño"]
```

### Reglas de Aislamiento Estricto (Data Isolation)
1. **Schema por Tenant:** `tenant_dental_anglo`, `tenant_taller_pima`, `tenant_shukran`.
2. **Cero Mezcla de RAG:** Índices vectoriales y documentos físicos en carpetas independientes.
3. **Credenciales Cifradas:** Tokens de Meta, IDs de Calendar y números de notificación independientes por cliente.

---

## 👥 3. Fichas de los 3 Clientes Piloto

### 🦷 Cliente 1: Clínica Dental Anglo (Izúcar de Matamoros, Puebla)
- **Fuga Principal:** Emergencias nocturnas desatendidas y 30% de inasistencias por falta de confirmación.
- **Agentes Asignados:** Triaje de dolor + Calificador de tratamientos mayores (Ortodoncia/Implantes) + Recordatorio 24h/2h.
- **Precio Estándar:** Setup \$6,000 MXN + \$2,500 MXN/mes.

### 🚗 Cliente 2: Centro de Diagnóstico Automotriz PIMA
- **Fuga Principal:** Mecánicos con manos ocupadas que no contestan llamadas. Consultas vagas sin datos del auto.
- **Agentes Asignados:** Recolector de ficha técnica (Año/Marca/Modelo/Falla) + Venta de Escaneo por Computadora + Agendamiento de rampas.
- **Precio Estándar:** Setup \$5,500 MXN + \$2,200 MXN/mes.

### 🍽️ Cliente 3: Shukran Restaurante (Comida Libanesa / Árabe)
- **Fuga Principal:** Salón lleno en horas pico; nadie atiende WhatsApp para reservas ni cotizaciones de banquetes familiares.
- **Agentes Asignados:** Conserje de reservas por turno (Terraza/Salón) + Menú interactivo + Cotizador de eventos privados.
- **Precio Estándar:** Setup \$4,500 MXN + \$1,800 MXN/mes.

---

## 💰 4. Costos de Meta (Tarifas Oficiales para México, Rate Card Octubre 2026, por Mensaje Entregado, NO por Conversación)

### Tarifas Oficiales de Meta (México - Por Mensaje Entregado)
*Tras agotar la cuota de 1,000 mensajes de servicio gratuitos al mes por número:*
- **Marketing:** $0.0397 USD por mensaje entregado.
- **Utilidad:** $0.0085 USD por mensaje entregado.
- **Autenticación:** $0.0085 USD por mensaje entregado.
- **Servicio:** $0.0085 USD por mensaje entregado.

### Modelo de Volumen por Cliente (Conversaciones/Mes × Mensajes × Categoría)
- **Ejemplo 1 (Atención y Servicio Habitual):**
  - 300 conversaciones/mes × ~5 mensajes = 1,500 mensajes.
  - 1,500 mensajes × $0.0085 USD ≈ **$12.75 USD**.
- **Ejemplo 2 (Campaña de Reactivación):**
  - Campaña de 1,000 mensajes de marketing = 1,000 × $0.0397 USD = **$39.70 USD**.

### Notas y Factores Financieros Pendientes
- **IVA por definir:** Pendiente determinar si los precios y tarifas son más IVA (+IVA).
- **Comisiones de cobro:** Pasarelas de pago (Stripe / Mercado Pago) aplican comisiones de ~3.6% + costo fijo por transacción.
- **Horas de onboarding por cliente no costeadas:** Aún no se ha imputado el costo de horas de trabajo para configuración inicial e integración por cada nuevo cliente.
- **Constancia expresa sobre Break-Even:** Se deja constancia expresa de que la afirmación previa de break-even con *"1 solo cliente"* depende de completar y absorber con precisión estos costos (volumen variable de mensajes Meta, comisiones de cobro e impuestos).

> **Fuente:** Rate card oficial de Meta (WhatsApp Business Platform), octubre 2026, México, facturación por mensaje entregado.

