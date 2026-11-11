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

## 💰 4. Estructura Financiera Realista

- **Costos Fijos Mensuales:**
  - VPS Contabo / Hetzner: \$250 MXN/mes.
  - Dominio y Hosting de Prototipos: \$150 MXN/mes.
- **Costos Variables Mensuales (3 a 10 Clientes):**
  - Tokens LLM (Gemini 1.5 Flash / GPT-4o-mini): ~\$400 MXN/mes.
  - Meta WhatsApp Cloud API: ~\$350 MXN/mes (1,000 conversaciones gratis).
- **Costo Operativo Base Total:** **\$1,150 MXN/mes**.
- **Punto de Equilibrio (Break-Even):** **1 solo cliente en retainer mensual**.
- **Margen Operativo:** Superior al **85%** a partir del segundo cliente.

