import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex flex-col items-center pt-16 pb-8 text-center">
      <Image src="/brand/mark.png" alt="" width={220} height={172} className="h-36 w-auto opacity-90" />
      <p className="mt-6 text-6xl font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page has galloped off</h1>
      <p className="mt-2 max-w-md text-muted">The product or page you&apos;re looking for may have sold out or moved. Try searching, or head back to the shop.</p>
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
