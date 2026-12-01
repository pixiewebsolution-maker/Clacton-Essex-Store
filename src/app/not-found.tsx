import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex flex-col items-center pt-16 pb-8 text-center">
      <Image src="/brand/clacton-horse.png" alt="" width={800} height={658} sizes="180px" className="h-36 w-auto" />
      <p className="mt-6 text-6xl font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-2 max-w-md text-muted">It may have moved, or the product may no longer be available. Try searching, or go back to the shop.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/shop" className="btn-primary">
          Browse the shop
        </Link>
        <Link href="/" className="btn-outline">
          Home
        </Link>
      </div>
    </section>
  );
}
