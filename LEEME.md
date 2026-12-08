# ValPlays — Tienda Gamer (Proyecto E-Commerce INACAP)

Tienda online funcional de claves digitales de videojuegos PC en pesos chilenos (CLP), ubicada de forma referencial en **Concepción (Bío-Bío, Chile)** y desarrollada para la **Evaluación 3 de E-Commerce (INACAP, entrega 9 de diciembre de 2026)**.

## 1. Cómo ejecutar el sitio web

### Opción A: GitHub Pages (Recomendada para demostración)
1. Sube todo el contenido de esta carpeta a un repositorio público en GitHub (por ejemplo `valplays-ecommerce`).
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Build and deployment**, selecciona **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. Guarda y abre la URL generada (`https://tu-usuario.github.io/valplays-ecommerce/`).

### Opción B: Entorno local
- **Con servidor local (recomendado):**
  ```bash
  python3 -m http.server 8000
  ```
  Luego abre `http://localhost:8000` en tu navegador.
- **Sin servidor:** Abre `index.html` directamente con doble clic (el archivo `js/data-fallback.js` respalda el catálogo y las recomendaciones cuando `fetch()` está restringido en `file://`).

## 2. Cómo regenerar los modelos de Machine Learning
El sistema de recomendación utiliza:
- **Componente No Supervisado:** `K-Means (k=3)` con estandarización Z-score sobre las características de los 12 juegos.
- **Componente Supervisado:** Clasificador Gaussiano Bayesiano entrenado con 120 registros sintéticos (`data/clientes_sinteticos.csv`).

Para regenerar `data/recomendaciones.json`:
```bash
cd ml
python3 generar_modelos.py
```
También puedes abrir y ejecutar `ml/recomendacion_valplays.ipynb`.

## 3. Datos ficticios para pruebas funcionales
- **Nombre ficticio:** Matías Valdés
- **Correo ficticio comprador:** `matias.prueba@valplays.cl`
- **Correo ficticio soporte tienda:** `ValPlaysSupport@gmail.com`
- **Ubicación referencial:** Concepción (Bío-Bío, Chile)
- **Modalidades:** `Digital Estándar ($0 CLP)` o `Digital Deluxe ($1.990 CLP · Soporte 24/7 por 7 días)`.
- **Medios de pago simulados:** Transferencia bancaria, Tarjeta de Débito o Tarjeta de Crédito (sin cobros reales).
- **Prueba A/B integrada:** Usa los botones superiores (`Versión A (Naranjo Neón)` / `Versión B (Verde Neón)`) o agrega `?ab=A` / `?ab=B` a la URL.
