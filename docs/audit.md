# Auditoría del sitio actual: leonesponcebsn.com

Fecha del rastreo: 6 de noviembre de 2026. Se recorrieron todas las URLs de los sitemaps de WordPress (`/wp-sitemap.xml`), unas 280 en total, más los destinos reales de cada enlace del menú.

## Resumen ejecutivo

| Área | Estado | Impacto en los objetivos del dueño |
| --- | --- | --- |
| Landing page | Sin hero, sin próximo juego, sin llamados a la acción | No impresiona; no vende boletos ni mercancía |
| Tienda | El header enlaza a acsports.shop; el footer enlaza a `/shop/`, que muestra noticias | Ventas perdidas; confusión |
| Roster | El menú "Jugadores" abre el roster de 2021 (6 jugadores) | Información incorrecta |
| Noticias | 163 artículos con buen contenido, sin categorías útiles | Valioso, pero difícil de navegar |
| Boletos | El menú "Tickets" abre un calendario 2026 vacío | Ventas de boletos perdidas |
| Contenido demo | Unas 40 páginas de demostración del tema "Alchemists" siguen públicas | Daña la credibilidad y el SEO |

## Stack técnico actual

- WordPress 7.1.4 con el tema **Alchemists** (tema comercial de deportes).
- Plugins: SportsPress, Revolution Slider 6.8, WPBakery (js_composer), Contact Form 7, MailChimp for WP, Instagram Feed, YouTube Embed Plus, Photo Gallery (bwg), Unlimited Logo Carousel, Alchemists Advanced Posts, Sticky Menu, Advanced iFrame, CookieLawInfo.
- El `<html lang="en-US">` está en inglés aunque el contenido es en español.
- No hay meta description ni etiquetas Open Graph en la portada.
- El HTML de la portada pesa unos 164 KB y carga 105 imágenes.
- El footer dice "Leones de Ponce 2020 | All Rights Reserved".
- El email `info@carlosc104.sg-host.com` (dominio temporal de SiteGround) aparece en el header, el footer y la página de contacto.

## Navegación

### Menú principal

| Etiqueta | Destino configurado | Lo que pasa realmente |
| --- | --- | --- |
| Home | `/` | OK |
| Noticias | `/news/` | OK (2 páginas de paginación) |
| Leones | `/wp/team/leones/` | **Roto**: redirige a un artículo de 2018 ("Leones ponchan su boleto a la postemporada") |
| Leones > Jugadores | `/list/2021/` | **Obsoleto**: roster de 2021 con 6 jugadores |
| Leones > Historia | `/about-us/` | OK |
| Tienda | `https://acsports.shop/leones-basketball/` | OK, pero se sale del sitio sin aviso |
| Tickets | `/calendar/2026/` | **Vacío**: la tabla del calendario 2026 no tiene filas |

### Menú del footer

| Etiqueta | Destino | Estado |
| --- | --- | --- |
| Home | `/` | OK |
| Noticias | `/news/` | OK |
| Tienda | `/shop/` | **Roto**: muestra noticias, no productos |
| Contáctanos | `/contact-us/` | OK |
| Historia | `/about-us/` | OK |
| Auspiciadores | `/sponsors/` | **Vacío**: la página no tiene contenido visible |

## Análisis página por página

### Portada (`/`)

Secciones en orden:

1. Grid de 6 noticias que muestra contadores crudos de vistas y "likes" (por ejemplo "834 / 559 / 0").
2. Widget de YouTube "Leones Post Game Show" (287 páginas de videos).
3. Carrusel de "Jugadores" con número y la frase "Check the Player Profile" en inglés.
4. Carrusel de "Auspiciadores".
5. Sidebar: tablas de posiciones de las secciones A y B, "Upcoming Games" (vacío) y "Past Games".
6. Footer con contacto, "Popular News" (artículos fijos de 2024) y redes sociales.

Problemas: no hay hero ni imagen de impacto, no hay llamado a comprar boletos ni mercancía, la mezcla de inglés y español es inconsistente, y "Upcoming Games" está vacío. Además existe una copia publicada en `/home-copy/`.

### Noticias (`/news/` y 163 artículos)

| Año | Artículos |
| --- | --- |
| 2018 | 11 |
| 2019 | 7 |
| 2020 | 12 |
| 2022 | 52 |
| 2023 | 14 |
| 2024 | 6 |
| 2025 | 57 |
| 2026 | 4 |

- Las URLs usan el formato `/AAAA/MM/DD/slug/`.
- Los artículos tienen buenas fotos de juego (DSC*.jpg) y el contenido está bien redactado en español.
- Las categorías ("uncategorized", "playoffs", "the-team") no se usan, así que no se puede filtrar por fichajes, juegos o comunicados.
- La sección "Popular News" del footer está fija en artículos de 2024.
- Último artículo: "Leones anuncian la firma del importado Avry Holmes" (19 de febrero de 2026).

### Jugadores (24 perfiles en `/player/*`)

- El roster 2026 real está en `/list/2026/` con 16 jugadores, pero ningún menú enlaza a esa página.
- En los perfiles todas las estadísticas están en 0, la posición dice "n/a" y las fechas de nacimiento son incorrectas (por ejemplo, Christian Negrón aparece como nacido el 8 de abril de 2022).
- Hay un duplicado: `/player/aleem-ford/` y `/player/aleem-ford-2/`.
- La lista `/list/player-list/` mezcla jugadores actuales y antiguos con una columna "Rank" que no significa nada.
- No hay fotos de jugadores consistentes; la mayoría de las imágenes son gráficos "New Project" de Canva de 356×356.

### Juegos (19 páginas en `/event/*`, temporada 2026)

- El marcador final funciona, pero el boxscore y las estadísticas de juego están todos en 0.
- `/event/indios-vs-leones-3/`, `/event/piratas-vs-leones-3/` y `/event/santeros-vs-leones-4/` fueron reemplazadas por el HTML crudo de TicketPlusPR, sin header ni footer del sitio.
- `/calendar/fixtures-results/` ("Calendario & Resultados") es la única página de calendario con datos.
- Los calendarios `/calendar/2019` a `/calendar/2026` y las páginas `calendar-regular-season-2019`, `calendario-temporada-2020` y `calendario-temporada-2024` están vacíos o duplicados.

### Equipos y posiciones

- 16 páginas de equipos (`/team/*`) que solo tienen pestañas vacías. `/team/leones/` muestra "Roster 2019".
- Las tablas `/table/seccion-a-2024/` y `/table/seccion-b/` funcionan y son el único dato de liga confiable.

### Historia (`/about-us/`)

- Es un texto extenso y valioso: la fundación en 1946, Pachín Vicéns, Tex Winter, Red Holzman, los "Cuatro Jinetes" de los 90, y los campeonatos de 2002, 2004 y 2014.
- Es un solo bloque de texto, sin fotos, sin línea de tiempo y sin tabla de campeonatos.
- La historia termina en 2014 y no cubre el subcampeonato de 2025.

### Boletos

| URL | Estado |
| --- | --- |
| `/tickets/` | Muestra el shortcode crudo `[xyz-ips snippet="event"]` |
| `/purchase-tickets/` | Contiene un iframe de TicketPlusPR (`ticketpluspr.com/#/Event/4459/Details`), pero ningún menú enlaza aquí |
| `/calendar/2026/` | Destino del menú "Tickets"; vacío |

### Tienda

- `/shop/`, `/cart/`, `/checkout/` y `/my-account/` son restos de WooCommerce sin productos.
- `/7064-2/` muestra como texto un iframe roto hacia `iframe.acsports.shop`.
- La tienda real es **acsports.shop/leones-basketball/** (WooCommerce de AC Sports):
  - Categorías: Jerseys, Shirts, Jackets & Hoodies, Pants, Headwear & Accessories.
  - Productos destacados: jerseys 2026 Home, Away y Alternate (sublimados y bordados, de $25 a $70, muchos en oferta), crop jerseys para mujer, "Drip Factory x Leones" ($60), Leon Pulse R-Flex, llaveros de goma y el libro "Libro Baloncesto Ponce".

### Contacto (`/contact-us/`)

- Formulario de Contact Form 7, mapa de Google del Auditorio Juan Pachín Vicéns, dirección y teléfono.
- Dirección: Auditorio Juan Pachín Vicéns, Calle Eduardo Ruberte, Ponce, PR 00716.
- Teléfono y fax: 787-692-2023 (el mismo número para los dos).
- El email publicado es el dominio temporal de SiteGround.

### Auspiciadores (`/sponsors/`)

- La página está vacía. Los logos (Brava Lubricants, Campioni, Centro Piezas y otros) solo aparecen en el carrusel de la portada.

### Páginas demo o basura (eliminar)

| Tipo | URLs |
| --- | --- |
| Páginas | `/sample-page/`, `/typography/`, `/shortcodes/` (y `-player`, `-team`, `-game`), `/home-copy/`, `/registration/`, `/terms-and-conditions/` (vacía), `/7064-2/` |
| WooCommerce | `/shop/`, `/cart/`, `/checkout/`, `/my-account/` |
| Rosters demo | `/list/bluebirds-roster/`, `/list/eagles-roster/`, `/list/alchemists-roster/`, `/list/alchemists-starters/`, `/list/player-ranking/`, `/list/players/`, `/list/roster-2019/` |
| Staff demo | `/staff/robert-frankson/` (lorem ipsum, "Australia"), `/staff/wilhelmus-caanen/` |
| Álbumes demo | `/album/meal-plan-2015/`, `cheerleader-squad`, `charity-activities`, `the-national-team`, `player-photoshoot`, `the-alchemists-stadium`, `player-portraits-2016`, `california-playoffs-2016`, `photoshoot-for-2017` |
| Galerías | `/bwg_gallery/golf/`, `/bwg_gallery/padres2020/`, `/bwg_gallery/shipping/` |
| Calendarios vacíos | `/calendar/calendar/`, `/calendar/calendar-regular-season-2019/` a `/calendar/2026/` |

## Mapa de redirecciones (301)

Estas redirecciones están implementadas en `next.config.ts`.

| URL antigua | URL nueva |
| --- | --- |
| `/news/`, `/news/page/:n/` | `/noticias` |
| `/:yyyy/:mm/:dd/:slug/` | `/noticias/:slug` |
| `/category/*`, `/tag/*` | `/noticias` |
| `/player/:slug/` | `/equipo/:slug` |
| `/list/*`, `/team/leones/`, `/wp/team/leones/` | `/equipo` |
| `/staff/*` | `/equipo#cuerpo-tecnico` |
| `/event/*`, `/calendar/*`, `/calendario-temporada-*`, `/calendar-regular-season-2019/`, `/table/*` | `/calendario` |
| `/tickets/`, `/purchase-tickets/` | `/boletos` |
| `/shop/`, `/cart/`, `/checkout/`, `/my-account/`, `/7064-2/` | `/tienda` (redirige a acsports.shop con UTM) |
| `/about-us/` | `/historia` |
| `/sponsors/` | `/auspiciadores` |
| `/contact-us/` | `/contacto` |
| Páginas demo restantes (`/sample-page/`, `/typography/`, `/shortcodes/*`, `/home-copy/`, `/registration/`, `/album/*`, `/bwg_gallery/*`, `/team/*`) | `/` |

## Recomendaciones aplicadas en el rediseño

1. **Landing page de alto impacto:** hero de pantalla completa, barra del próximo juego con cuenta regresiva, noticia principal, vitrina del jersey 2026, roster interactivo, resultados y posiciones, legado con contadores animados, media y auspiciadores.
2. **Tienda siempre visible:** botón "Tienda" fijo en el header, botón flotante "Comprar" en móvil, productos destacados en la portada, en los artículos y en los perfiles de jugadores. Todos los enlaces llevan parámetros UTM para medir las ventas que vienen del sitio.
3. **Contenido editable por el staff:** Sanity Studio en `/studio` para noticias, jugadores, cuerpo técnico, juegos, auspiciadores, productos destacados y ajustes generales. Al publicar, las páginas se regeneran solas.
4. **Limpieza:** eliminar todo el contenido demo, corregir `lang="es"`, añadir metadatos y Open Graph, y usar un email oficial del equipo.
5. **Conservar el SEO:** redirecciones 301 desde todas las URLs antiguas.

## Pendiente de confirmar con el dueño

- Email oficial de contacto.
- Logo en alta resolución, colores oficiales y tipografías.
- Fotos y video para el hero.
- Fuente de estadísticas 2026 (feed oficial del BSN o entrada manual).
- Acceso al feed de productos de acsports.shop, por si se quiere automatizar los productos destacados más adelante.
