RETO 30 DÍAS · VERSIÓN REUTILIZABLE / IPHONE
==========================================

NOVEDADES
- Fecha del reto actual editable desde Perfil > Fechas de tu reto actual.
  Cambiarla solo desplaza el calendario y mantiene los avances de ese ciclo.
- En Plan y Perfil > Organiza tu próximo reto puedes elegir la fecha del Día 1.
- Los botones «Hoy» y «1 del próximo mes» facilitan elegir el inicio.
- «Empezar desde el día 1» crea un reto nuevo, con los 30 días sin completar.
  Si hubo actividad en el ciclo anterior, o ya finalizó, guarda una copia
  del progreso anterior en Progreso > Retos anteriores.
- La secuencia del plan vuelve siempre a Día 1 = Piernas, aunque el ciclo
  comience otro día de la semana.
- Se conserva la guía con dibujos y músculos, el temporizador y la meta de
  hidratación de 2 litros/día.
- Exportar respaldo incluye también el historial de retos anteriores.
  Importar respaldo admite archivos anteriores de la app (versión 2).

ACTUALIZAR TU REPOSITORIO DE GITHUB PAGES
1. Antes de actualizar, abre tu app actual > Perfil > Exportar respaldo.
   Guarda el JSON en Archivos (iPhone) como medida de seguridad.
2. Descomprime este ZIP. En tu repositorio de GitHub, sube el contenido:
     index.html
     app.css
     app.js
     sw.js
     manifest.webmanifest
     icons/icon-192.png
     icons/icon-512.png
     icons/apple-touch-icon.png
   Se pueden mantener los archivos de la carpeta «icons» que ya tenías.
   El archivo LEEME_INSTALACION.txt es opcional.
3. Sobrescribe los archivos con los mismos nombres y confirma (Commit).
   Conserva el repositorio y la MISMA dirección de GitHub Pages para que
   el navegador encuentre el progreso local previo.
4. Abre la app desde Safari o desde el ícono de inicio con conexión a internet.
   Si ves la versión anterior, cierra la app completamente y ábrela de nuevo;
   la nueva versión del service worker actualizará la caché. No borres los
   datos del sitio ni elimines la aplicación sin tener un respaldo.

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
