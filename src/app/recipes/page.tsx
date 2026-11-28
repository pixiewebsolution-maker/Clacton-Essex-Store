import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getPosts } from "@/lib/catalog";
import { RecipeCard } from "@/components/home/RecipeCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { unsplash } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Recipes & tips",
  description: "Kerala and South Indian recipes, cooking tips and store news from Clacton Essex Store's.",
};

export default async function RecipesPage() {
  const posts = await getPosts(24);
  return (
    <>
      <PageHeader crumbs={[{ label: "Recipes" }]} title="Recipes and Tips" description="Home style recipes, festival specials and store news." image={unsplash("photo-1767114915989-c6ab3c8fc42e", 2000, 700)} />
      <section className="container-x pt-10">
        {posts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <RecipeCard key={p.slug} post={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <BookOpen className="size-10 text-brand-500" strokeWidth={1.5} />
            <p className="mt-4 text-lg font-bold">Recipes are coming soon</p>
            <p className="mt-1 max-w-md text-sm text-muted">
              Posts published in WordPress (Posts → Add New) appear here automatically.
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
