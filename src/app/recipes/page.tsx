import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getPosts } from "@/lib/catalog";
import { RecipeCard } from "@/components/home/RecipeCard";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Recipes",
  description: "Kerala and South Indian recipes and cooking ideas from Clacton Essex Store's.",
};

export default async function RecipesPage() {
  const posts = await getPosts(24);
  return (
    <>
      <PageHeader crumbs={[{ label: "Recipes" }]} title="Recipes" description="Kerala and South Indian dishes to make at home." banner="page-recipes" />
      <section className="container-x pt-10">
        {posts.length ? (
          <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <RecipeCard key={p.slug} post={p} />
            ))}
          </Reveal>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <BookOpen className="size-10 text-brand-500" strokeWidth={1.5} />
            <p className="mt-4 text-lg font-bold">Recipes are coming soon</p>
            <p className="mt-1 max-w-md text-sm text-muted">
              Until then, browse the ingredients for your favourite Kerala dishes.
            </p>
            <Link href="/shop" className="btn-primary mt-6">
              Shop ingredients
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
