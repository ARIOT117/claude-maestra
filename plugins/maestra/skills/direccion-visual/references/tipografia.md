# Tipografía

La letra dice de qué lugar se trata antes de leer. Elígela por el negocio, no por costumbre.

## Cómo elegir

1. Escribe tres adjetivos del **lugar**, no del diseño: «ruidoso, de barrio, abundante».
2. Lee el registro `~/.claude/maestra-tipografias.md` si existe. No repitas la letra de título de los últimos cinco proyectos.
3. Escoge tres candidatas de familias distintas (gruesa, condensada, con remate, geométrica, manuscrita firme).
4. Ponlas con el **título real** a tamaño real, en 390 y 1440 px. Mira la captura. Decide por la que se ve del lugar.
5. Para texto corrido, una familia tranquila que contraste. A veces basta una sola familia con pesos muy distintos.
6. Anota en el registro una línea: fecha, giro, título, texto, efecto. Sin nombre ni datos del cliente.

## Gastadas

Inter, Roboto, Poppins, Montserrat, Playfair Display, Cormorant, DM Sans, DM Serif, Space Grotesk, Fraunces, Instrument Serif, Outfit, Bebas Neue, Oswald. Úsalas solo si la marca ya las tiene o si puedes explicar por qué aquí.

## Puntos de partida

Todas son gratuitas (OFL o Apache). Se comprobó en sus archivos que traen `á é í ó ú ü ñ ¿ ¡ $ €`.

| Carácter del lugar | Título | Texto |
| --- | --- | --- |
| Cálido, de barrio | Corben, Caprasimo, Sansita, Shrikhand | Cabin, Karla |
| Antojo, ruido, abundancia | Chango, Bowlby One, Lilita One, Bagel Fat One | Work Sans, Rubik |
| Oficio, rudo, mecánico | Staatliches, Big Shoulders, Alfa Slab One, Holtwood One SC | Libre Franklin, IBM Plex Sans |
| Deporte, velocidad | Saira Extra Condensed, Teko, Sofia Sans Extra Condensed | Saira, Sofia Sans |
| Cuidado, piel, calma | Marcellus, Gilda Display, Tenor Sans, Federo | Jost, Questrial, Mulish |
| Clínico y cercano | Onest, Hanken Grotesk, Albert Sans, Radio Canada Big | la misma familia |
| Serio con criterio | Brygada 1918, Petrona, Labrada, Besley | Public Sans, Schibsted Grotesk |
| Editorial, de autor | Piazzolla, Rosarivo, Oranienbaum, Trirong | Alegreya Sans, Rosario |
| Juguetón, familiar | Grandstander, Gluten, Baloo 2, Sour Gummy | Nunito Sans, Cabin |
| Moda, ancho, contemporáneo | Unbounded, Krona One, Syncopate, Anybody | Manrope, Epilogue |
| Noche, espectáculo | Limelight, Rozha One, Vidaloka, Ultra | Hind, Encode Sans |

## Al construir

- Títulos grandes: interlineado 0.95 a 1.1 y espaciado ligeramente negativo. Revisa que el acento de una línea no choque con la de arriba.
- Texto: 17 a 20 px, interlineado 1.5, menos de 75 caracteres por línea.
- Precios y horas con `font-variant-numeric: tabular-nums`.
- Dos familias y tres o cuatro archivos como máximo, en `woff2`, servidos desde el proyecto y con su licencia. Paquetes: `@fontsource/<nombre>`.
- `font-display: swap` y una fuente de respaldo de ancho parecido.
