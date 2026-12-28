import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/shared/ui/icons";
import { formatPrice } from "../model/format-price";
import type { Product } from "../model/product";
import { productUrl } from "../model/urls";
import { ProductLinkStatus } from "./product-link-status";

type ProductCardProps = {
  product: Product;
  searchText: string;
  photoLoading: "eager" | "lazy";
};

export function ProductCard({
  product,
  searchText,
  photoLoading,
}: ProductCardProps) {
  return (
    <article className="relative flex h-full flex-col gap-xs rounded-m bg-neutral-100 p-xs shadow-300 outline-offset-2 outline-accent-600 has-[a:focus-visible]:outline-2">
      <div className="flex flex-col gap-2xs wrap-anywhere">
        <h2 className="font-heading text-h4">
          <Link
            href={productUrl(product.id, searchText)}
            // The pseudo-element extends the link to the whole card, over the photo.
            className="outline-none after:absolute after:inset-0 after:z-1 after:rounded-m"
          >
            {product.name}
            <ProductLinkStatus />
          </Link>
        </h2>
        <p className="text-neutral-800">{product.binomialName}</p>
      </div>
      <div className="relative mt-auto h-75 overflow-hidden rounded-s bg-neutral-200">
        <Image
          src={product.imagePath}
          // The name next to the photo already says what it shows.
          alt=""
          fill
          loading={photoLoading}
          sizes="(min-width: 75rem) 22rem, (min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw"
          className="object-cover"
        />
        <p className="absolute bottom-2xs left-2xs flex h-10 items-center rounded-full bg-neutral-100 px-xs font-heading text-h6">
          {formatPrice(product.price)}
        </p>
        <span className="absolute right-2xs bottom-2xs flex size-10 items-center justify-center rounded-full bg-neutral-100">
          <ArrowUpRightIcon />
        </span>
      </div>
    </article>
  );
}
