# Reto 30 · Edición personal v8

En **Plan → Guía de ejercicios** puedes abrir los doce movimientos. Arrastra el modelo para girar, elige una cámara o cambia la velocidad con **1×**. La plancha es estática. Si el dispositivo no ofrece WebGL se muestra una imagen. Las demostraciones son ilustrativas.

Los datos de la versión anterior se leen en el primer inicio. El progreso, perfil, historial y la sesión en curso se guardan juntos en `reto30.personal.v8`. Los respaldos JSON v2 y v3 siguen siendo compatibles. La sesión en curso se recupera en pausa en este dispositivo y queda fuera de las exportaciones.

Para publicar, conserva la URL de GitHub Pages y actualiza todo el proyecto, incluidas las carpetas `poses/` y `vendor/`, además de `studio.js` y `motion.js`. Los recursos 3D son locales. Three.js r160 se distribuye con su licencia MIT en `vendor/THREE-LICENSE.txt`.

Para probar, usa `python3 -m http.server 4173` y abre http://localhost:4173. Ejecuta `node --test tests/*.cjs` para comprobar la estabilidad de las extremidades.

INSTALAR EN UN IPHONE NUEVO
1. Publica el contenido completo del ZIP en GitHub Pages / HTTPS.
2. Desde Safari, abre la URL del repositorio publicado.
3. Toca Compartir > Agregar a Inicio y, si aparece, Abrir como app web.
4. Ábrela una vez con conexión a internet para guardar los archivos sin conexión.

DATOS
- El progreso se guarda localmente en cada instalación; no hay nube.
- El historial anterior no se mezcla con el reto que estás iniciando.
- Si cambias de URL, iPhone o navegador, exporta e importa el JSON manualmente.
- Un reto dura exactamente 30 días consecutivos desde la fecha elegida,
  aunque cambie el mes calendario.
