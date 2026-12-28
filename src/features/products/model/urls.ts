export function readSearchText(q: string | string[] | undefined): string {
  if (Array.isArray(q)) {
    return q[0] ?? "";
  }
  return q ?? "";
}

export function catalogUrl(searchText: string): string {
  return withSearch("/", searchText);
}

export function productUrl(id: string, searchText: string): string {
  return withSearch(`/product/${encodeURIComponent(id)}`, searchText);
}

function withSearch(path: string, searchText: string): string {
  if (searchText === "") {
    return path;
  }
  return `${path}?${new URLSearchParams({ q: searchText })}`;
}
