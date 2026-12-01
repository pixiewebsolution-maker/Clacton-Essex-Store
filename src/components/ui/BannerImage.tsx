import { getImageProps } from "next/image";
import type { Banner } from "@/lib/banners";
import { cn } from "@/lib/utils";

/** Banner sizes in pixels. New banners should be made at exactly these sizes. */
const SIZES = {
  home: { wide: [2400, 900], phone: [1080, 1350], shape: "aspect-[1080/1350] sm:aspect-[2400/900]" },
  promo: { wide: [2400, 760], phone: [1080, 1200], shape: "aspect-[1080/1200] sm:aspect-[2400/760]" },
  page: { wide: [2400, 700], phone: [1080, 960], shape: "aspect-[1080/960] sm:aspect-[2400/700]" },
} as const;

interface Props {
  banner: Banner;
  kind: keyof typeof SIZES;
  alt: string;
  /** The first picture on the page, which loads straight away */
  first?: boolean;
  /** Load it now, but after more important pictures */
  soon?: boolean;
  className?: string;
}

/** Shows the phone or wide version of a banner. The whole picture is always visible, so its text is never cut off. */
export function BannerImage({ banner, kind, alt, first, soon, className }: Props) {
  const size = SIZES[kind];
  const common = {
    alt,
    sizes: "100vw",
    loading: first || soon ? "eager" : "lazy",
    fetchPriority: first ? "high" : soon ? "low" : "auto",
    decoding: first ? "sync" : "async", // draw the main banner with the rest of the page, so it isn't blank for a moment
  } as const;
  const { props: wide } = getImageProps({ ...common, src: banner.wide, width: size.wide[0], height: size.wide[1] });
  const { props: phone } = getImageProps({ ...common, src: banner.phone, width: size.phone[0], height: size.phone[1] });

  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={wide.srcSet} sizes="100vw" />
      <img {...phone} alt={alt} className={cn("block w-full bg-brand-100 object-cover", size.shape, className)} />
    </picture>
  );
}
