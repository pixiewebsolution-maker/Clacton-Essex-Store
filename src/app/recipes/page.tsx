import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getPosts } from "@/lib/catalog";
import { RecipeCard } from "@/components/home/RecipeCard";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Recipes",
  description: "Recipes and cooking ideas from Clacton Essex Store's, with the ingredients to match.",
};

export default async function RecipesPage() {
  const posts = await getPosts(24);
  return (
    <>
      <PageHeader crumbs={[{ label: "Recipes" }]} title="Recipes" description="Dishes to cook at home, with everything you need in one place." banner="page-recipes" />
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
              Until then, find the ingredients for your favourite dishes in our shop.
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
