import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/types";
import { unsplash } from "@/lib/utils";

export function RecipeCard({ post }: { post: Post }) {
  return (
    <Link href={`/recipes/${post.slug}`} className="lift group flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={post.image ?? unsplash("photo-1767114915989-c6ab3c8fc42e", 700, 440)}
          alt=""
          fill
          sizes="(min-width:1024px) 400px, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-muted">{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        <h3 className="mt-2 text-lg leading-snug font-bold group-hover:text-brand-600">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
      </div>
    </Link>
  );
}
