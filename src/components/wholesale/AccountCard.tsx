import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/PageHeader";

/** Narrow card used by the login and password pages. */
export function AccountCard({ title, text, children, footer }: { title: string; text?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="bg-brand-50 pt-8 pb-16">
      <div className="container-x">
        <Breadcrumbs items={[{ label: "Wholesale", href: "/wholesale" }, { label: title }]} />
        <div className="mx-auto mt-8 max-w-md rounded-2xl bg-white p-6 shadow-card sm:p-9">
          <h1 className="text-[31px] leading-tight font-bold">{title}</h1>
          {text && <p className="mt-2 text-muted">{text}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center">{footer}</p>}
      </div>
    </section>
  );
}
