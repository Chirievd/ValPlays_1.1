# 7. Pruebas Funcionales y Registro de Correcciones

## 7.1 Lista de Verificación de Pruebas Funcionales (Sección 5.4)
| ID | Caso de Prueba | Resultado Esperado | Resultado Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **PF-01** | Búsqueda sin coincidencias (ej. `"FIFA"`) | Muestra mensaje útil y botón *"Mostrar todos los juegos"*. | Cumple en escritorio y móvil. | APROBADO |
| **PF-02** | Límite de stock en carrito | Impide agregar más unidades que el stock del juego (máx. 6) y avisa. | Bloquea botón y muestra mensaje. | APROBADO |
| **PF-03** | Cambio de modalidad de entrega | Actualiza costo de entrega ($0 vs $1.490) y total inmediatamente. | Recalcula Subtotal + Entrega = Total. | APROBADO |
| **PF-04** | Error de formulario en Checkout | Muestra qué corregir sin borrar nombre ni correo ya escritos. | Mantiene datos y lista errores. | APROBADO |
| **PF-05** | Confirmación y recarga (F5) | Genera `VP-2026-XXXX`, indica *"No se efectuó cobro real"* y persiste tras F5. | Se conserva en *Mis Pedidos*. | APROBADO |
| **PF-06** | Recomendador ML con producto agotado | Al agotar stock en carrito, el recomendador excluye ese juego. | Muestra aviso y reemplaza sugerencia. | APROBADO |
| **PF-07** | Vista móvil 390 px y escritorio 1366 px | Sin desborde horizontal ni controles solo hover. | Diseño fluido verificado. | APROBADO |

## 7.2 Plantilla para Dos Correcciones Post-Prueba de Usuarios (Sección 5.3)
> *Nota: Tras aplicar la prueba a U01, U02 y U03, tomen captura de pantalla del problema antes de corregir, apliquen el ajuste en `css/styles.css` o `js/app.js`, y tomen captura posterior.*

### Corrección 1: *(Nombre del problema detectado con U01–U03)*
- **Captura anterior:** *(Pegar o referenciar `captura_1_antes.png`)*
- **Corrección aplicada:** *(Describir qué se cambió en HTML/CSS/JS)*
- **Captura posterior y comprobación:** *(Pegar o referenciar `captura_1_despues.png`)*

### Corrección 2: *(Nombre del problema detectado con U01–U03)*
- **Captura anterior:** *(Pegar o referenciar `captura_2_antes.png`)*
- **Corrección aplicada:** *(Describir qué se cambió en HTML/CSS/JS)*
- **Captura posterior y comprobación:** *(Pegar o referenciar `captura_2_despues.png`)*
