# 3. Arquitectura, Alojamiento, Seguridad y Normativa Chilena

## 3.1 Diagrama de Componentes Implementados
```mermaid
flowchart LR
    U["Usuario (Móvil 390px / PC 1366px)"] --> UI["Interfaz Web (index.html + styles.css)"]
    UI --> LOG["Lógica Cliente (js/app.js)"]
    LOG --> CAT["Catálogo (data/catalogo.json)"]
    LOG --> REC["Salidas ML (data/recomendaciones.json)"]
    LOG --> LS["Persistencia Local (localStorage: carrito, pedidos, consultas)"]
    ML["Notebook / Script Python (ml/generar_modelos.py)"] -->|Genera| REC
    ML -->|Usa| SYN["Datos Sintéticos (data/clientes_sinteticos.csv)"]
    GH["Alojamiento Estático (GitHub Pages)"] -->|Sirve| UI
```

- **Dónde se guarda el catálogo:** En `data/catalogo.json` (con respaldo local en `js/data-fallback.js` para permitir apertura directa sin servidor).
- **Cómo se conserva el pedido:** Mediante `localStorage` (`valplays_orders_v1`). Al recargar la página, la sección *Mis Pedidos de Prueba Guardados* reconstruye los mismos ítems, cantidades, modalidad, costos y estado.
- **Distinción prototipo vs producción:** El proyecto implementado corre 100% en frontend estático (GitHub Pages / local) para datos ficticios. Una futura arquitectura de producción requeriría un backend (ej. Node.js/FastAPI), base de datos relacional (PostgreSQL) y pasarela de pagos real (Webpay Plus / Mercado Pago) para validar precios y stock en servidor.

## 3.2 Seguridad, Riesgos y Límites del Prototipo
1. **Riesgo 1 — Manipulación del lado del cliente (precio/stock en navegador):** Al no existir backend, un usuario técnico podría inspeccionar o alterar variables en consola. *Medida aplicada:* Validación estricta de rangos, cantidades (`1 <= qty <= stock`) y sanitización de entradas (`escapeHTML`) contra XSS en `js/app.js`. *Límite declarado:* En producción, precio y stock deben validarse en servidor.
2. **Riesgo 2 — Persistencia en `localStorage`:** Los datos almacenados en `localStorage` no están cifrados y son accesibles desde el mismo navegador. *Medida aplicada:* Se declara explícitamente en pantalla que el sitio opera **solo con datos ficticios de prueba** y no debe usarse para datos personales reales ni contraseñas/API keys.

## 3.3 Normativa Chilena Aplicable (al 9 de diciembre de 2026)
- **Ley N° 19.496 (Protección de los Derechos de los Consumidores):** Exige informar precio total en pesos chilenos (CLP), características relevantes y condiciones de contratación de forma veraz y oportuna antes de la compra. En bienes digitales (claves revelables), se informa previamente la excepción al derecho de retracto una vez visualizado el código y la garantía ante claves defectuosas.
- **Ley N° 21.719 (Reforma sobre Protección de Datos Personales, vigente desde el 1 de diciembre de 2026):** Establece principios de licitud, finalidad explícita, proporcionalidad, consentimiento informado y seguridad. En ValPlays se informa la finalidad académica del formulario y se minimizan los datos solicitados (solo nombre y correo ficticios).
