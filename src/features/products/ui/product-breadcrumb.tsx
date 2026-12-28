import Link from "next/link";
import { ChevronRightIcon } from "@/shared/ui/icons";
import { catalogUrl } from "../model/urls";

type ProductBreadcrumbProps = {
  name: string;
  searchText: string;
};

export function ProductBreadcrumb({
  name,
  searchText,
}: ProductBreadcrumbProps) {
  return (
    <nav aria-label="Ruta de navegación">
      <ol className="flex flex-wrap items-center gap-3xs text-b1 text-neutral-800">
        <li className="flex items-center gap-3xs">
          <Link
            href={catalogUrl(searchText)}
            className="rounded-2xs outline-offset-2 outline-accent-600 focus-visible:outline-2"
          >
            Inicio
          </Link>
          <ChevronRightIcon />
        </li>
        <li aria-current="page" className="min-w-0 wrap-anywhere">
          {name}
        </li>
      </ol>
    </nav>
  );
}
