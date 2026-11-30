import { Phone } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { nav, site } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { AnnouncementBar } from "./AnnouncementBar";
import { SearchBar } from "./SearchBar";
import { HeaderActions } from "./HeaderActions";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenuButton } from "./MobileNav";
import { NavLink } from "./NavLink";
import { StickyHeader } from "./StickyHeader";

/** Search on the left, logo in the centre and basket on the right, with the main links underneath. */
export async function Header() {
  const categories = await getCategories();
  return (
    <>
      <AnnouncementBar />
      <StickyHeader>
        <div className="container-x grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[78px] lg:gap-8">
          <div className="flex items-center">
            <MobileMenuButton categories={categories} />
            <SearchBar className="hidden w-full max-w-sm lg:block" />
          </div>
          <Logo />
          <HeaderActions />
        </div>
        <div className="container-x pb-3 lg:hidden">
          <SearchBar />
        </div>
        <div className="hidden border-t border-line lg:block">
          <div className="container-x flex h-[54px] items-center justify-between gap-4">
            <CategoryMenu categories={categories} />
            <nav aria-label="Main" className="flex flex-1 items-center justify-end min-[1360px]:justify-center">
              {nav.map((item) => (
                <NavLink key={item.href} href={item.href}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <a href={site.phoneHref} className="hidden items-center gap-2 text-sm font-bold whitespace-nowrap hover:text-brand-600 min-[1360px]:flex">
              <Phone className="size-4 text-brand-500" />
              {site.phone}
            </a>
          </div>
        </div>
      </StickyHeader>
    </>
  );
}
