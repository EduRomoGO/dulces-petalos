import type { Product } from "./product";

export function filterProducts(
  products: readonly Product[],
  searchText: string,
): Product[] {
  const searched = normalize(searchText.trim());

  return products.filter(({ name, binomialName }) =>
    [name, binomialName].some((text) => normalize(text).includes(searched)),
  );
}

function normalize(text: string): string {
  // NFD splits "é" into "e" and a combining accent, which \p{M} matches.
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
