# Wikijuego

Un juego de navegación por la Wikipedia en español: empiezas en un artículo y tienes que llegar a otro usando solo los enlaces de cada página, sin volver atrás y sin buscar.

**Juega en: <https://wikijuego.netlify.app>** (publicado en Netlify).

La idea no es mía. Es un juego clásico, conocido como *wikirace* o «el juego de la Wikipedia», que unos amigos jugaban de niños: abrir un artículo aleatorio y llegar a un tema concreto en el menor número de clics. Este proyecto solo lo lleva a una aplicación web en español, con las reglas integradas y un enfoque educativo.

## Cómo se juega

1. La partida empieza en un artículo de la Wikipedia en español.
2. Arriba ves tu destino. Púlsalo cuando quieras para releer de qué trata.
3. Lee el artículo y pulsa enlaces que te acerquen al destino. Cada enlace es un clic.
4. Ganas al llegar al artículo destino.

Al terminar aparece un repaso con un resumen breve de cada artículo que has recorrido.

## Modos

- **Reto del día**: el mismo inicio y destino para todo el mundo cada día. Cambia a medianoche (hora local). Gana quien llegue con menos clics y el resultado se puede compartir. El inicio sale de una lista de más de 300 temas cotidianos que se recorre entera antes de repetir ninguno.
- **Clics limitados**: llega antes de gastar 5, 7, 10, 15 o 20 clics.
- **Mínimo de clics**: sin límite. Se busca el camino más corto y te puedes rendir.
- **Contrarreloj**: llega antes de que se acabe el tiempo (de 1 a 10 minutos).

En la partida libre, el destino se sortea por área de conocimiento (ciencias sociales, ciencia, historia, arte y literatura, filosofía, geografía) o lo eliges tú con el buscador.

## Retos para clase

Desde la portada, **Crear un reto para clase** permite al docente elegir asignatura, título, artículo de inicio, artículo de destino y modo, y generar un enlace para compartir con el grupo.

Cada estudiante abre el enlace, escribe su nombre y juega el mismo camino. Al terminar, **Copiar resultado para enviar** copia su nombre, el resultado, el tiempo, la ruta completa y cuántas veces salió de la pestaña, para que el docente pueda revisarlo.

Estas partidas no cuentan en las estadísticas personales.

## Reglas

La propia aplicación hace cumplir las reglas:

- Solo cuentan los enlaces a otros artículos dentro de la página. Imágenes, categorías, enlaces externos y enlaces rotos están desactivados.
- No se puede volver atrás: el botón «atrás» del navegador queda bloqueado durante la partida.
- No se puede buscar dentro de la página: el buscador del navegador no encuentra el texto del artículo y los atajos de búsqueda están desactivados.
- El reloj se para mientras carga cada página.
- Se cuentan las veces que el jugador sale de la pestaña y aparecen en el resultado.

## Estadísticas

Para cada modo se guardan partidas jugadas, porcentaje de victorias, mejores partidas y distribución de clics. En el reto del día, también la racha actual y la mejor racha. Todo se guarda solo en el navegador de cada jugador.

## Cómo funciona

Es una web estática de tres archivos, sin dependencias ni base de datos:

- `index.html`: estructura de las pantallas.
- `styles.css`: diseño.
- `app.js`: lógica del juego.

Los artículos se cargan en directo desde la API pública de la Wikipedia en español. La aplicación los muestra en su propia interfaz y decide qué enlaces se pueden pulsar.

Los retos de clase viajan dentro del propio enlace, en el parámetro `?clase=`.

## Cómo usarlo en tu ordenador

Hace falta abrirlo a través de un servidor local. Por ejemplo, desde la carpeta del proyecto:

```sh
python3 -m http.server 8000
```

y después abrir <http://localhost:8000> en el navegador.

## Pendiente

- Clasificación global del reto del día.

## Licencia

- **Código**: licencia [MIT](LICENSE).
- **Artículos**: no forman parte del repositorio. Se cargan en directo desde la Wikipedia en español y están disponibles bajo licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es).
