# Layers with one-way imports

The code is split into five layers, and imports between them go in one direction. A product component receives its data as props, so Storybook and the tests can render it without a network. A change in the external API stays inside the API layer.

| Layer         | Folder                          | Can import                                 |
| ------------- | ------------------------------- | ------------------------------------------ |
| Pages         | `src/app/`                      | Every other layer                          |
| API           | `src/api/`                      | The model of every feature                 |
| Feature model | `src/features/<feature>/model/` | No other layer                             |
| Feature UI    | `src/features/<feature>/ui/`    | The model of its feature and the shared UI |
| Shared UI     | `src/shared/ui/`                | No other layer                             |

Pages read the URL, request the data, apply the product filter, and pass the result to the UI. The API layer is outside `src/features/products/` because one `api` object groups every resource.

The product model contains the `Product` type and pure functions. It is called "model" and not "domain" because the business rules belong to the backend.

ESLint rejects any other import between layers with `import/no-restricted-paths`. `eslint.config.mjs` reads the folders of `src/features/` and generates the limits of each one, so a new feature is checked from its first file. A feature cannot import another feature. The rule comes with `eslint-config-next`, so it adds no dependency. `eslint-plugin-import` 2.32.0 does not declare support for ESLint 10, so check that the rule still reports errors when you upgrade ESLint.

## Considered options

We rejected entity classes, repositories, and use cases. The application only reads a product list and a single product. A use case would only forward the call to `api`, a repository would wrap an object that already hides the routes and the schemas, and an entity class would have no behavior to hold.
