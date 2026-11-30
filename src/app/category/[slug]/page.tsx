import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategories, getCategory } from "@/lib/catalog";
import { categoryBanner, categoryMeta } from "@/lib/category-meta";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";

export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategory(slug);
  if (!cat) return { title: "Category not found" };
  return {
    title: `Buy ${cat.name} online`,
    description: `${cat.description} Order for local delivery in Essex or collect from our Clacton-on-Sea shop.`,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

async function Header({ params }: { params: PageProps<"/category/[slug]">["params"] }) {
  const { slug } = await params;
  const cat = await getCategory(slug);
  if (!cat) notFound();
  return (
    <PageHeader
      crumbs={[{ label: "Shop", href: "/shop" }, { label: cat.name }]}
      title={cat.name}
      meta={`${cat.count} ${cat.count === 1 ? "product" : "products"}`}
      description={cat.description}
      image={cat.image ?? categoryBanner(cat.slug)}
      light={cat.image ? undefined : categoryMeta(cat.slug).banner}
    />
  );
}

async function Results(props: PageProps<"/category/[slug]">) {
  const [{ slug }, sp] = await Promise.all([props.params, props.searchParams]);
  return <ProductListing path={`/category/${slug}`} searchParams={sp} base={{ category: slug }} activeCategory={slug} />;
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <>
      <Suspense fallback={<div className="h-[260px] animate-pulse bg-brand-900 sm:h-[320px] lg:h-[360px]" />}>
        <Header params={props.params} />
      </Suspense>
      <section className="container-x pt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Results {...props} />
        </Suspense>
      </section>
    </>
  );
}
