import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { getBanner } from "@/lib/banners";
import { cn } from "@/lib/utils";
import { BannerImage } from "./BannerImage";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, light }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-[15px] font-semibold", light ? "text-white/75" : "text-muted")}>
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

/**
 * Inner page hero. If the page has a finished banner in banners.json, its title and text are already in
 * the picture. Otherwise, they appear over `image` or the standard backdrop.
 */
export function PageHeader({
  title,
  description,
  crumbs,
  banner,
  image,
  meta,
  children,
}: {
  title: ReactNode;
  description?: string;
  crumbs: Crumb[];
  /** Banner name, such as "page-shop" */
  banner?: string;
  /** Photo to use when there's no banner, such as one added in WordPress */
  image?: string;
  meta?: string;
  children?: ReactNode;
}) {
  const ready = getBanner(banner);
  if (ready) {
    return (
      <section>
        <h1 className="sr-only">{title}</h1>
        <BannerImage banner={ready} kind="page" alt={ready.alt} first />
        <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-6">
          <Breadcrumbs items={crumbs} />
          {meta && <p className="text-sm font-bold text-brand-700">{meta}</p>}
        </div>
        {children && <div className="container-x">{children}</div>}
      </section>
    );
  }

  const backdrop = getBanner("backdrop");
  return (
    <section className={cn("relative isolate flex min-h-[89vw] overflow-hidden sm:min-h-[29.2vw]", image ? "bg-brand-700 text-white" : "bg-brand-100 text-ink")}>
      {image ? (
        <>
          <Image src={image} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/85 via-brand-950/60 to-brand-950/20" />
        </>
      ) : (
        backdrop && <BannerImage banner={backdrop} kind="page" alt="" first className="absolute inset-0 -z-10 h-full object-bottom" />
      )}
      <div className="container-x flex flex-col py-8 sm:justify-center sm:py-12">
        <div className="hero-copy-static sm:max-w-[46%]">
          <Breadcrumbs items={crumbs} light={Boolean(image)} />
          <h1 className="mt-3 text-[36px] leading-[1.08] break-words sm:text-5xl lg:text-[60px]">{title}</h1>
          {description && <p className="mt-3 line-clamp-3 max-w-xl text-base sm:text-lg lg:text-xl">{description}</p>}
          {meta && <p className="mt-3 text-sm font-semibold">{meta}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
