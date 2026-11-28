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

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
    </svg>
  );
}

export async function Header() {
  const categories = await getCategories();
  return (
    <>
      <AnnouncementBar />
      <div className="hidden bg-brand-50 lg:block">
        <div className="container-x flex h-16 items-center gap-3">
          <CategoryMenu categories={categories} variant="select" />
          <SearchBar className="w-full max-w-xl" />
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="ml-auto flex items-center gap-2 text-sm font-bold text-ink hover:text-brand-600">
            <WhatsAppIcon className="size-5 text-brand-500" />
            {site.phone}
          </a>
        </div>
      </div>
      <StickyHeader>
        <div className="container-x flex h-[68px] items-center gap-3 lg:h-[76px]">
          <MobileMenuButton categories={categories} />
          <Logo />
          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
            {nav.slice(0, 2).map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
            <CategoryMenu categories={categories} variant="link" />
            {nav.slice(2).map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <HeaderActions />
        </div>
        <div className="container-x pb-3 lg:hidden">
          <SearchBar />
        </div>
      </StickyHeader>
    </>
  );
}

