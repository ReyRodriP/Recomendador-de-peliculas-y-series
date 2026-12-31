# Recomendador de películas y series

## Descripción

Aplicación web para ayudar a los usuarios a elegir películas y series según sus géneros, preferencias y otros filtros. Se podrá explorar una lista de resultados, elegir una opción al azar con una ruleta o pedir recomendaciones a un asistente de inteligencia artificial.

El proyecto comenzará enfocado en Netflix y podrá incorporar otras plataformas de streaming más adelante. La disponibilidad de cada título dependerá del país seleccionado.

## Objetivos

- Facilitar la búsqueda de películas y series.
- Ayudar a decidir qué ver mediante una selección aleatoria.
- Ofrecer recomendaciones a partir de filtros o descripciones en lenguaje natural.
- Guardar preferencias, favoritos e historial sin requerir una cuenta.

## Alcance inicial (MVP)

- Búsqueda de películas y series por género.
- Filtros opcionales, como tipo de contenido, año, duración, clasificación por edad y plataforma.
- Lista de resultados para que el usuario elija.
- Ruleta para seleccionar una opción al azar de los resultados.
- Recomendaciones con IA a partir de una descripción del usuario.
- Selección de país o región desde un selector visible en la parte superior de la aplicación.
- Guardado local de la región y de las preferencias del usuario.
- Interfaz y contenido en español.

La búsqueda tradicional requerirá seleccionar al menos un género. La búsqueda mediante IA podrá hacerse a partir de una descripción; si no se encuentran resultados, se informará al usuario.

## Reglas y comportamiento

- **Región:** se podrá cambiar desde un selector en la parte superior. La selección se guardará en `localStorage` y se usará en las consultas de disponibilidad. El valor inicial será República Dominicana. Para las consultas a servicios externos se utilizará el código de país que estos requieran (por ejemplo, TMDB usa códigos ISO de país; República Dominicana corresponde a `DO`).
- **Idioma:** español en la primera versión. Se evaluará agregar otros idiomas en el futuro.
- **Edades:** se podrá mostrar contenido de todas las edades. La clasificación por edad solo restringirá los resultados cuando el usuario aplique ese filtro.
- **Sin resultados:** se mostrará un mensaje indicando que no se encontraron opciones. No se mostrarán resultados inventados por la IA.
- **Conexión:** la aplicación requerirá conexión a internet y no ofrecerá funcionamiento sin conexión.
- **Persistencia local:** los datos del usuario se guardarán en el navegador sin necesidad de iniciar sesión. No tendrán una caducidad automática definida inicialmente; el usuario podrá borrar sus datos desde la aplicación.
- **Datos y caché:** la información almacenada no tendrá vencimiento automático definido inicialmente. La aplicación requerirá conexión a internet y deberá permitir actualizar los resultados para consultar cambios recientes en los servicios externos.

## Tecnologías previstas

### Frontend

- Angular
- TypeScript

### Backend

- Node.js
- Express
- API de The Movie Database (TMDB)
- API de inteligencia artificial, por seleccionar

Las credenciales de los servicios externos se mantendrán en el backend y no se expondrán en el cliente.

## API del backend

- `GET /api/genres?type=movie|tv`: géneros del tipo de contenido solicitado.
- `GET /api/discover?type=movie|tv&genres=28,12&region=DO&page=1`: resultados normalizados y paginados.
- `GET /api/titles/:type/:id?region=DO`: detalle del título y disponibilidad por región.

El detalle agrupa proveedores en streaming, alquiler, compra, gratis y con anuncios. Si TMDB no ofrece disponibilidad para la región solicitada, las categorías se devuelven vacías.

## Integraciones y disponibilidad

TMDB proporcionará información de películas, series y géneros. La disponibilidad en plataformas puede variar según el país y cambiar con el tiempo, por lo que se consultará usando la región seleccionada. No se afirmará que un título está disponible en una plataforma sin datos que lo respalden.

La IA ayudará a interpretar lo que busca el usuario y a generar recomendaciones. Los títulos mostrados deberán corresponder a resultados verificados por las fuentes de datos de la aplicación.

## Privacidad

La aplicación no requerirá una cuenta para guardar preferencias. La información local se almacenará en el navegador, por ejemplo, en `localStorage`, y se podrá eliminar desde la aplicación. La primera versión no sincronizará los datos entre dispositivos.

## Plan de desarrollo

1. **Fundamentos:** crear el frontend y el backend, configurar TMDB y definir los modelos de películas, series y proveedores.
2. **Búsqueda:** implementar géneros, filtros, selección de región y presentación de resultados.
3. **Preferencias locales:** guardar la región, los favoritos y el historial en el navegador.
4. **Detalle y disponibilidad:** consultar información completa y proveedores de streaming de cada título según la región.
5. **Ruleta:** elegir aleatoriamente entre los resultados de la página actual, sin repetir hasta agotar las opciones de esa ronda.
6. **IA:** interpretar descripciones, consultar títulos reales y comunicar claramente cuando no haya resultados.
7. **Más plataformas:** ampliar las opciones según la disponibilidad de datos por región.

## Pendiente de definir

- Proveedor de IA y sus límites de uso.
- Filtros exactos que estarán disponibles en la primera versión.
- Qué información incluirá cada resultado y cómo se enlazará con la plataforma.
- Estrategia para actualizar la caché de consultas externas cuando cambien los datos de las fuentes.
- Estructura final de la API del backend.

## Iniziacion 

# FRONT
1. ng new <project-name>
2. pnpm exec ng add @angular/material

# BACK
1. npm init -y
2. npm install express
3. npm install dotenv cors
4. npm install -D typescript tsx @types/node @types/express @types/cors