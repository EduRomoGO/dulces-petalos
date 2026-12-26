# Next.js con App Router en lugar de React con Vite

La aplicación es el catálogo público de una floristería, que se difunde mediante buscadores y enlaces compartidos. Por tanto, se usa Next.js con App Router: el servidor pide los datos y entrega el HTML de cada producto con su contenido y sus metadatos.

## Alternativas consideradas

| Criterio | Next.js (elegida) | React con Vite |
|---|---|---|
| ⭐ Qué recibe un buscador o una red social al pedir la página de un producto (un catálogo comercial se difunde por esas vías) | **HTML con el nombre, el precio y los metadatos del producto, porque los datos se piden en el servidor.** | Un documento vacío con los mismos metadatos en todos los productos, hasta que se ejecuta el JavaScript. |
| Piezas que hay que entender para mantener dos vistas de solo lectura | ⚠️ Componentes de servidor y de cliente, y caché en el servidor: un error de límite entre ambos rompe la página. *Mitigación:* las páginas pedirán los datos y los pasarán a componentes sin acceso a la API. | **Solo código de navegador, con un modelo de ejecución único.** |
| Cómo se consume la API con su certificado caducado | ⚠️ Requiere una excepción en el servidor y una ruta propia para las imágenes. *Mitigación:* ambas se limitarán al dominio de la API y se retirarán cuando se renueve el certificado. | **El proxy de desarrollo resuelve datos e imágenes con una opción, aunque solo en local.** |

## Consecuencias

La ventaja depende de que los datos se pidan en componentes de servidor. Si una página los pidiera desde el navegador, el HTML inicial llegaría sin productos y se perdería el motivo de esta elección.
