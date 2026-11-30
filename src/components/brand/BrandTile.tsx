import Image from "next/image";
import Link from "next/link";
import type { Brand } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The brand's logo, or its name in plain text where there is no logo to use. */
export function BrandMark({ brand, className }: { brand: Brand; className?: string }) {
  return (
    <span className={cn("relative grid place-items-center bg-white", className)}>
      {brand.logo ? (
        <span className="relative block size-full">
          <Image src={brand.logo} alt={brand.name} fill sizes="180px" className="object-contain" />
        </span>
      ) : (
        <span className="text-center text-xl leading-tight font-bold text-brand-800 sm:text-[24px]">{brand.name}</span>
      )}
    </span>
  );
}

export function BrandTile({ brand }: { brand: Brand }) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="lift flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white hover:border-brand-300"
    >
      <BrandMark brand={brand} className="h-28 px-5 py-6 sm:h-32" />
      <span className="mt-auto flex min-h-[58px] flex-col justify-center border-t border-line bg-brand-50 px-3 py-2 text-center">
        {brand.logo && <span className="truncate text-sm font-bold">{brand.name}</span>}
        <span className="text-xs font-semibold text-muted">
          {brand.count} {brand.count === 1 ? "product" : "products"}
        </span>
      </span>
    </Link>
  );
}
