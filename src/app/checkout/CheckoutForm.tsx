"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Banknote, CreditCard, Loader2, Lock, MapPin, ShoppingBasket, Store, Truck } from "lucide-react";
import { checkoutSchema, totals, upcomingDays, type CheckoutData, type CheckoutInput } from "@/lib/checkout";
import { delivery, site } from "@/lib/site";
import { dealShortLabel } from "@/lib/combos";
import { useCart } from "@/store/cart";
import { useWholesale } from "@/store/wholesale";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatPrice } from "@/lib/utils";
import { ProductImage } from "@/components/product/ProductImage";
import { Field } from "@/components/ui/Field";
import { useBasketPrice, useComboOffers } from "@/components/combos/ComboProvider";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-card sm:p-7">
      <h2 className="flex items-center gap-3 text-lg font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-brand-500 text-sm text-white">{n}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function CheckoutForm({ cardEnabled }: { cardEnabled: boolean }) {
  const mounted = useMounted();
  const router = useRouter();
  const params = useSearchParams();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const reprice = useCart((s) => s.reprice);
  const refreshWholesale = useWholesale((s) => s.refresh);
  const { setOffers } = useComboOffers();
  const basket = useBasketPrice(lines);
  const [submitting, setSubmitting] = useState(false);
  const days = useMemo(() => (mounted ? upcomingDays(6) : []), [mounted]);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<CheckoutInput, unknown, CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { method: "delivery", payment: cardEnabled ? "card" : "cod", slot: "", date: "", items: [], expectedTotal: 0 },
  });

  const method = useWatch({ control, name: "method" });
  const payment = useWatch({ control, name: "payment" });
  const date = useWatch({ control, name: "date" });
  const slot = useWatch({ control, name: "slot" });

  useEffect(() => {
    if (params.get("cancelled")) toast.info("Payment cancelled. Your basket is still here.");
  }, [params]);

  useEffect(() => {
    if (days.length && !date) setValue("date", days[0].value);
  }, [days, date, setValue]);

  useEffect(() => {
    setValue(
      "items",
      lines.map((l) => ({ id: l.id, quantity: l.quantity, option: l.option })),
    );
  }, [lines, setValue]);

  useEffect(() => {
    if (method === "collection" && payment === "cod") setValue("payment", cardEnabled ? "card" : "store");
    if (method === "delivery" && payment === "store") setValue("payment", cardEnabled ? "card" : "cod");
  }, [method, payment, cardEnabled, setValue]);

  if (!mounted) return <div className="mt-8 h-[600px] animate-pulse rounded-2xl bg-white shadow-card" />;

  if (!lines.length) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-20 text-center shadow-card">
        <ShoppingBasket className="size-12 text-brand-600" strokeWidth={1.5} />
        <p className="mt-4 text-xl font-bold">Your basket is empty</p>
        <Link href="/shop" className="btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  const subtotal = basket.subtotal;
  const t = totals(method, subtotal);
  const belowMinimum = method === "delivery" && subtotal < delivery.minimumOrder;

  const onSubmit = async (data: CheckoutData) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, expectedTotal: t.total }) });
      const json = await res.json();
      if (!res.ok) {
        if (json.prices) {
          reprice(json.prices);
          await refreshWholesale();
        }
        if (json.offers) setOffers(json.offers);
        if (json.issues) {
          for (const issue of json.issues) if (issue.path?.[0]) setError(issue.path[0], { message: issue.message });
        }
        toast.error(json.error ?? "Something went wrong");
        setSubmitting(false);
        return;
      }
      if (payment !== "card" || !String(json.redirect).startsWith("http")) clear();
      if (String(json.redirect).startsWith("http")) window.location.assign(json.redirect);
      else router.push(json.redirect);
    } catch {
      toast.error("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const payments = [
    { value: "card", label: "Card, Apple Pay or Google Pay", sub: cardEnabled ? "Secure payment via Stripe" : "Available soon", icon: CreditCard, disabled: !cardEnabled },
    { value: "cod", label: "Pay on delivery", sub: "Cash or card at your door", icon: Banknote, disabled: method === "collection" },
    { value: "store", label: "Pay in store", sub: "When you collect your order", icon: Store, disabled: method === "delivery" },
  ] as const;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
      <div className="space-y-6">
        <Step n={1} title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" error={errors.firstName?.message}>
              <input {...register("firstName")} autoComplete="given-name" className="input" />
            </Field>
            <Field label="Last name" error={errors.lastName?.message}>
              <input {...register("lastName")} autoComplete="family-name" className="input" />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input {...register("email")} type="email" autoComplete="email" className="input" />
            </Field>
            <Field label="Mobile number" error={errors.phone?.message}>
              <input {...register("phone")} type="tel" autoComplete="tel" placeholder="07…" className="input" />
            </Field>
          </div>
        </Step>

        <Step n={2} title="Delivery or collection">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { value: "delivery", label: "Home delivery", sub: subtotal >= delivery.freeThreshold ? "Free for this order" : `${formatPrice(delivery.fee)}, free over £${delivery.freeThreshold}`, icon: Truck },
              { value: "collection", label: "Click and collect", sub: `Free from our ${site.address.city} shop`, icon: Store },
            ].map((o) => (
              <label
                key={o.value}
                className={cn(
                  "flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 p-4 transition",
                  method === o.value ? "border-brand-700 bg-brand-50" : "border-line hover:border-brand-200",
                )}
              >
                <input type="radio" value={o.value} {...register("method")} className="sr-only" />
                <span className={cn("grid size-11 place-items-center rounded-xl", method === o.value ? "bg-brand-500 text-white" : "bg-surface text-ink")}>
                  <o.icon className="size-5" />
                </span>
                <span>
                  <span className="block font-bold">{o.label}</span>
                  <span className="text-[15px] text-muted">{o.sub}</span>
                </span>
              </label>
            ))}
          </div>

          {method === "delivery" ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Address line 1" error={errors.address1?.message} className="sm:col-span-2">
                <input {...register("address1")} autoComplete="address-line1" className="input" />
              </Field>
              <Field label="Address line 2 (optional)" className="sm:col-span-2">
                <input {...register("address2")} autoComplete="address-line2" className="input" />
              </Field>
              <Field label="Town / city" error={errors.city?.message}>
                <input {...register("city")} autoComplete="address-level2" className="input" />
              </Field>
              <Field label="Postcode" error={errors.postcode?.message}>
                <input {...register("postcode")} autoComplete="postal-code" className="input" />
              </Field>
              <p className="flex items-start gap-2 text-xs text-muted sm:col-span-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0" /> We currently deliver to {delivery.areas.join(", ")} postcodes across Clacton and the Tendring area.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex gap-3 rounded-2xl bg-brand-50 p-4 text-sm">
              <MapPin className="size-5 shrink-0 text-brand-700" />
              <span>
                <b className="block">{site.legalName}</b>
                {site.address.line1}, {site.address.city}, {site.address.postcode}. Bring your order number when you collect.
              </span>
            </div>
          )}

          <div className="mt-6">
            <p className="text-[15px] font-semibold">{method === "delivery" ? "Delivery day" : "Collection day"}</p>
            <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
              {days.map((d) => (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => setValue("date", d.value, { shouldValidate: true })}
                  className={cn(
                    "flex min-w-[76px] flex-col items-center rounded-2xl border-2 px-3 py-2.5 transition",
                    date === d.value ? "border-brand-700 bg-brand-500 text-white" : "border-line bg-white hover:border-brand-200",
                  )}
                >
                  <span className={cn("text-xs font-semibold", date === d.value ? "text-brand-100" : "text-muted")}>{d.day}</span>
                  <span className="text-sm font-bold">{d.date}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-[15px] font-semibold">Time slot</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {delivery.slots.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setValue("slot", s, { shouldValidate: true })}
                  className={cn(
                    "rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition",
                    slot === s ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line bg-white hover:border-brand-300",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {(errors.slot || errors.date) && <p className="mt-2 text-xs font-medium text-sale">{errors.slot?.message ?? errors.date?.message}</p>}
          </div>
        </Step>

        <Step n={3} title="Payment">
          <div className="space-y-3">
            {payments.map((p) => (
              <label
                key={p.value}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl border-2 p-4 transition",
                  p.disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                  payment === p.value ? "border-brand-700 bg-brand-50" : "border-line hover:border-brand-200",
                )}
              >
                <input type="radio" value={p.value} disabled={p.disabled} {...register("payment")} className="sr-only" />
                <span className={cn("grid size-5 place-items-center rounded-full border-2", payment === p.value ? "border-brand-700" : "border-line")}>
                  {payment === p.value && <span className="size-2.5 rounded-full bg-brand-700" />}
                </span>
                <p.icon className="size-5 text-brand-600" />
                <span className="flex-1">
                  <span className="block font-bold">{p.label}</span>
                  <span className="text-[15px] text-muted">{p.sub}</span>
                </span>
              </label>
            ))}
            {errors.payment && <p className="text-xs font-medium text-sale">{errors.payment.message}</p>}
          </div>
          <Field label="Order notes (optional)" className="mt-5">
            <textarea {...register("notes")} rows={3} placeholder="Delivery instructions or anything else we should know" className="input resize-none" />
          </Field>
        </Step>
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 max-h-[320px] divide-y divide-line overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={l.key} className="flex items-center gap-3 py-3">
                <div className="relative">
                  <ProductImage src={l.image} alt="" category={l.category} sizes="56px" className="size-14 rounded-xl [&_svg]:size-6" />
                  <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-500 text-[12px] font-bold text-white">{l.quantity}</span>
                </div>
                <span className="min-w-0 flex-1 text-[15px] font-semibold">
                  <span className="line-clamp-2">{l.name}</span>
                  {l.option && <span className="block text-xs text-muted">{l.option}</span>}
                  {basket.lines[l.key]?.tier && <span className="block text-xs text-brand-600">Bulk saving applied</span>}
                  {basket.lines[l.key]?.offer && <span className="block text-xs text-brand-600">{dealShortLabel(basket.lines[l.key].offer!.deal)}</span>}
                </span>
                <span className="text-sm font-bold tabular-nums">{formatPrice(basket.lines[l.key]?.total ?? l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[17px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold tabular-nums">{formatPrice(t.subtotal)}</dd>
            </div>
            {basket.saving > 0 && <p className="-mt-1 text-sm font-semibold text-brand-700">Includes offer savings of {formatPrice(basket.saving)}</p>}
            <div className="flex justify-between">
              <dt className="text-muted">{method === "delivery" ? "Delivery" : "Collection"}</dt>
              <dd className="font-semibold">{t.shipping ? formatPrice(t.shipping) : <span className="text-brand-600">Free</span>}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-xl">
              <dt className="font-bold">Total</dt>
              <dd className="font-bold tabular-nums">{formatPrice(t.total)}</dd>
            </div>
          </dl>
          {belowMinimum && (
            <p className="mt-4 rounded-xl bg-brand-50 px-3 py-2 text-xs font-medium text-sale">
              Minimum order for delivery is {formatPrice(delivery.minimumOrder)}. Add a little more or choose click and collect.
            </p>
          )}
          <button type="submit" disabled={submitting || belowMinimum} className="btn-primary mt-5 h-14 w-full text-base">
            {submitting ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
            {submitting ? "Placing order…" : payment === "card" ? `Pay ${formatPrice(t.total)}` : "Place order"}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            We check prices and stock again when you place your order.
          </p>
        </div>
      </aside>
    </form>
  );
}
