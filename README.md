# Dulces Pétalos

Web application for the plant catalog of the Dulces Pétalos flower shop, built with Next.js and TypeScript.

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

## Scripts

`package.json` defines all the scripts. To know whether a change can be merged, run `npm run check`. GitHub Actions runs the same command on every pull request and on every push to `main`.

## Documentation

- [Architecture decisions](docs/adr/)
