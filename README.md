# Dulces Pétalos

Aplicación web del catálogo de plantas de la floristería Dulces Pétalos, construida con Next.js y TypeScript. Por ahora solo contiene la página inicial.

## Arranque

Necesitas Node 26, la versión que fija `.nvmrc`. Si usas [nvm](https://github.com/nvm-sh/nvm), ejecuta `nvm install` en la raíz del repositorio para instalarla y activarla.

1. Instala las dependencias:

   ```bash
   npm ci
   ```

2. Arranca el servidor de desarrollo:

   ```bash
   npm run dev
   ```

3. Abre <http://localhost:7104>. Verás el título «Dulces Pétalos».

## Órdenes

| Orden | Función |
|---|---|
| `npm run dev` | Arranca el servidor de desarrollo en el puerto 7104. |
| `npm run build` | Comprueba los tipos y genera la versión de producción. |
| `npm start` | Sirve en el puerto 7104 la versión generada con `npm run build`. |

## Documentación

- [Decisiones de arquitectura](docs/adr/)
