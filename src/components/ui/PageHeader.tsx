import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn, unsplash } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, light }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-[14.5px] font-semibold", light ? "text-white/75" : "text-muted")}>
        {[{ label: "Home", href: "/" }, ...items].map((c, i, arr) => (
          <li key={i} className="flex items-center gap-1.5">
            {c.href && i < arr.length - 1 ? (
              <Link href={c.href} className={light ? "transition hover:text-white" : "hover:text-brand-600"}>
                {c.label}
              </Link>
            ) : (
              <span className={cn("line-clamp-1", light ? "text-white" : "text-brand-600")} aria-current="page">
                {c.label}
              </span>
            )}
            {i < arr.length - 1 && <ChevronRight className="size-3.5 opacity-70" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const DEFAULT_PHOTO = unsplash("photo-1534723452862-4c874018d66d", 2000, 700);

/**
 * Inner page hero: full width photo banner with a dark fade, title, breadcrumb and optional meta.
 * `image` should be a wide photo (about 2000 x 700).
 */
export function PageHeader({
  title,
  description,
  crumbs,
  image,
  light,
  meta,
  children,
}: {
  title: ReactNode;
  description?: string;
  crumbs: Crumb[];
  image?: string;
  /** Background colour for a pale banner, which uses dark text */
  light?: string;
  meta?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-900" style={light ? { backgroundColor: light } : undefined}>
      <Image src={image ?? DEFAULT_PHOTO} alt="" fill priority sizes="100vw" className={cn("-z-10 object-cover", light ? "object-right opacity-25 md:opacity-100" : "hero-zoom")} />
      {!light && (
        <>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/50 to-black/15" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-black/40 to-transparent" />
        </>
      )}
      <div className="container-x flex min-h-[260px] flex-col justify-center py-12 sm:min-h-[320px] lg:min-h-[360px]">
        <div className={cn("hero-copy-static max-w-2xl", light ? "text-ink md:max-w-[46%]" : "text-white")}>
          <Breadcrumbs items={crumbs} light={!light} />
          <h1 className="mt-4 text-[34px] leading-[1.1] font-bold sm:text-5xl lg:text-[56px]">{title}</h1>
          {description && <p className="mt-4 max-w-xl text-[16.5px] leading-relaxed opacity-90 sm:text-lg">{description}</p>}
          {meta && <p className={cn("mt-4 text-sm font-bold", light ? "text-brand-800" : "text-brand-200")}>{meta}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
