import { getCategories } from "@/lib/catalog";
import { mainFirst } from "@/lib/category-meta";
import { nav } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { AnnouncementBar } from "./AnnouncementBar";
import { HeaderActions } from "./HeaderActions";
import { HeaderSearch } from "./HeaderSearch";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenuButton } from "./MobileNav";
import { NavLink } from "./NavLink";
import { StickyHeader } from "./StickyHeader";
import { FairyLights } from "@/components/season/ChristmasDecor";

// The logo links home, and the Shop menu links to all products
const LINKS = nav.filter((item) => item.href !== "/" && item.href !== "/shop");

/** One row: the full logo, main links, then search and basket. On phones, the logo is in the centre. */
export async function Header({ christmas = false }: { christmas?: boolean }) {
  const categories = mainFirst(await getCategories());
  return (
    <>
      <AnnouncementBar christmas={christmas} />
      <StickyHeader>
        <div className="container-x flex h-[84px] items-center justify-between gap-3 lg:h-[108px] lg:gap-6">
          <div className="flex flex-1 lg:hidden">
            <MobileMenuButton categories={categories} />
          </div>
          <div className="flex xl:flex-1">
            <Logo eager className="h-[70px] lg:h-[92px]" />
          </div>
          <nav aria-label="Main" className="hidden items-center lg:flex xl:gap-2">
            <CategoryMenu categories={categories} />
            {LINKS.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2 lg:flex-none xl:flex-1">
            <HeaderSearch />
            <HeaderActions />
          </div>
        </div>
        {christmas && <FairyLights />}
      </StickyHeader>
    </>
  );
}
