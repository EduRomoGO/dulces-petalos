type SearchStatusProps = {
  searchText: string;
  count: number;
};

export function SearchStatus({ searchText, count }: SearchStatusProps) {
  return (
    <p
      role="status"
      className={count > 0 ? "sr-only" : "text-center text-neutral-800"}
    >
      {formatStatus(searchText, count)}
    </p>
  );
}

function formatStatus(searchText: string, count: number): string {
  const searched = searchText.trim();
  if (count === 0) {
    return searched === ""
      ? "No hay productos"
      : `No hay productos que coincidan con «${searched}»`;
  }
  const products = count === 1 ? "1 producto" : `${count} productos`;
  return searched === "" ? products : `${products} para «${searched}»`;
}
