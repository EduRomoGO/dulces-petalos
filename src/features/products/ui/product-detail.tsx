import Image from "next/image";
import { formatFertilizer, formatWaterings } from "../model/care";
import { formatPrice } from "../model/format-price";
import type { Product } from "../model/product";

type ProductDetailProps = {
  product: Product;
};

export function ProductDetail({ product }: ProductDetailProps) {
  return (
    <article className="grid gap-l md:grid-cols-2 lg:grid-cols-[37.5rem_minmax(0,1fr)]">
      <div className="relative h-62.5 w-full overflow-hidden rounded-m bg-neutral-400/20 md:h-120 lg:h-226.25">
        <Image
          src={product.imagePath}
          // The name next to the photo already says what it shows.
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 64rem) 37.5rem, (min-width: 48rem) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-s wrap-anywhere">
        <div className="flex flex-col gap-3xs">
          <h1 className="font-heading text-h1">{product.name}</h1>
          <p className="text-neutral-800">{product.binomialName}</p>
        </div>
        <p className="font-heading text-h4">{formatPrice(product.price)}</p>
        <ul className="flex flex-col gap-2xs pl-xs text-b2">
          <li className="flex before:whitespace-pre before:content-['·_'_/_'']">
            {formatWaterings(product.wateringsPerWeek)}
          </li>
          <li className="flex before:whitespace-pre before:content-['·_'_/_'']">
            {formatFertilizer(product.fertilizerType)}
          </li>
        </ul>
      </div>
    </article>
  );
}
