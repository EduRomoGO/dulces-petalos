# Dulces Pétalos

Web application for the plant catalog of the Dulces Pétalos flower shop, built with Next.js and TypeScript. For now, it only contains the home page.

## Getting started

You need Node 26, the version that `.nvmrc` pins. If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm install` at the root of the repository to install and activate it.

1. Install the dependencies:

   ```bash
   npm ci
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open <http://localhost:7104>. The page shows the heading "Dulces Pétalos".

## Commands

| Command             | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`       | Starts the development server on port 7104.               |
| `npm run build`     | Checks the types and creates the production build.        |
| `npm start`         | Serves the build created by `npm run build` on port 7104. |
| `npm run lint`      | Checks the format with Prettier and the code with ESLint. |
| `npm run lint:fix`  | Formats the files and applies ESLint's automatic fixes.   |
| `npm run typecheck` | Checks the types.                                         |
| `npm test`          | Runs the tests with Vitest.                               |
| `npm run check`     | Runs `lint`, `typecheck`, `test`, and `build`.            |

GitHub Actions runs `npm run check` on every pull request and on every push to `main`.

## Documentation

- [Architecture decisions](docs/adr/)
