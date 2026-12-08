# 8. Bitácora del Uso Crítico de IA (Sección 4.3)

| # | Fecha | Herramienta | Objetivo / Prompt | Resultado Obtenido | Decisión del Equipo y Evidencia | Prueba Realizada | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | 07-12-2026 | Generación de Imagen IA | Adaptar `Logo.jpg` cambiando *"GAMING TOURNAMENT"* por *"ValPlays TIENDA GAMER"*. | Generó `assets/logo.jpg` conservando escudo, control y estilo neón. | **Aceptada.** Se integró en header y hero del sitio. | Verificación visual en móvil (390 px) y escritorio (1366 px). | Equipo ValPlays |
| **2** | 07-12-2026 | Asistente IA (Código) | Diseñar paleta gamer con botón verde neón `#65E817` y texto blanco. | Propuso texto `#FFFFFF` sobre `#65E817`. | **DESCARTADA.** El contraste blanco sobre verde neón es menor a 4,5:1 y falla WCAG. Se descartó y reemplazó por texto oscuro `#090D16` (12,13:1). | Cálculo matemático WCAG en `ml/generar_modelos.py`. | Equipo ValPlays |
| **3** | 07-12-2026 | Asistente IA (ML) | Implementar modelos K-Means y clasificador supervisado en Python. | Entregó versión inicial dependiente de `scikit-learn`. | **MODIFICADA.** Se reescribió el entrenamiento en NumPy/Pandas puro para garantizar ejecución sin librerías externas en cualquier entorno. | Ejecución de `ml/generar_modelos.py` (accuracy sintético 96,67%, 3 clústeres). | Equipo ValPlays |
| **4** | 07-12-2026 | Asistente IA (Frontend) | Construir flujo de carrito, checkout con preservación de datos y `localStorage`. | Generó `js/app.js` con validación F07 y persistencia F08. | **Aceptada.** Se revisó que los errores no limpien el formulario y que no se recomienden productos con stock 0. | Pruebas PF-02, PF-04, PF-05 y PF-06. | Equipo ValPlays |
| **5** | 07-12-2026 | Asistente IA (Normativa) | Redactar aviso legal y de privacidad adaptado a Chile (diciembre 2026). | Incluyó Ley 19.496 y Ley 21.719 (vigente desde el 1 de diciembre de 2026). | **Aceptada y verificada.** Se contrastó vigencia de la Ley 21.719 y se integró en `#postventa`. | Revisión de enlaces y texto en sección Políticas y Ayuda. | Equipo ValPlays |

## Fuentes y Recursos Externos
- Biblioteca del Congreso Nacional de Chile (BCN): Ley N° 19.496 sobre Protección de los Derechos de los Consumidores.
- Biblioteca del Congreso Nacional de Chile (BCN): Ley N° 21.719 sobre Protección de Datos Personales (vigencia 1 de diciembre de 2026).
- W3C Web Content Accessibility Guidelines (WCAG 2.1) — Criterio 1.4.3 Contraste mínimo (4,5:1).
- Documentación oficial de GitHub Pages para despliegue estático.
