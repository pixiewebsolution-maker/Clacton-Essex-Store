import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPost, getPosts } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/ui/PageHeader";

export async function generateStaticParams() {
  const posts = await getPosts(20);
  // Cache Components needs at least one entry to prerender the route shell.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "welcome" }];
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return post ? { title: post.title, description: post.excerpt.slice(0, 155) } : { title: "Recipe not found" };
}

async function Article({ params }: { params: PageProps<"/recipes/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <article className="container-x max-w-3xl pt-8">
      <Breadcrumbs items={[{ label: "Recipes", href: "/recipes" }, { label: post.title }]} />
      <h1 className="mt-6 text-[34px] leading-tight font-bold sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
      {post.image && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl">
          <Image src={post.image} alt="" fill priority sizes="768px" className="object-cover" />
        </div>
      )}
      <div className="prose-wp mt-8" dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}

export default function RecipePage(props: PageProps<"/recipes/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x max-w-3xl pt-8"><div className="h-96 animate-pulse rounded-2xl bg-surface" /></div>}>
      <Article params={props.params} />
    </Suspense>
  );
}
