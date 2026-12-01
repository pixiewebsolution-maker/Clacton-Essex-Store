"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Field } from "@/components/ui/Field";
import { site } from "@/lib/site";
import { applicationSchema, type ApplicationData, type ApplicationInput } from "@/lib/wholesale-form";
import { postForm } from "./post";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-lg font-bold">{title}</legend>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Short wholesale application. Customers choose a password later, from the email sent when they're approved. */
export function ApplyForm() {
  const [sent, setSent] = useState<"sent" | "demo" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput, unknown, ApplicationData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { otherDelivery: false, declaration: false, website: "" },
  });
  const otherDelivery = useWatch({ control, name: "otherDelivery" });

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const onSubmit = async (data: ApplicationData) => {
    setProblem(null);
    const reply = await postForm("apply", data);
    if (reply.ok) return setSent(reply.demo ? "demo" : "sent");
    for (const issue of reply.issues ?? []) {
      const field = issue.path[0];
      if (typeof field === "string" && field in applicationSchema.shape) setError(field as keyof ApplicationInput, { message: issue.message });
    }
    setProblem(reply.error ?? "Something went wrong. Please try again.");
  };

  if (sent) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-center py-10 text-center outline-none">
        <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600">
          <CheckCircle2 className="size-9" />
        </span>
        <h2 className="mt-5 text-2xl font-bold">Application sent</h2>
        <p className="mt-2 max-w-md text-muted">
          Thank you. We&apos;ll review your application and email you with our decision. If you&apos;re approved, the email will explain how to
          log in.
        </p>
        {sent === "demo" && (
          <p className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold">
            Demo mode: WordPress isn&apos;t connected, so this application wasn&apos;t saved.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <Group title="Your business">
        <Field label="Business name" error={errors.business?.message} className="sm:col-span-2">
          <input {...register("business")} autoComplete="organization" className="input" />
        </Field>
        <Field label="Business address" error={errors.address1?.message} className="sm:col-span-2">
          <input {...register("address1")} autoComplete="address-line1" className="input" />
        </Field>
        <Field label="Address line 2" optional error={errors.address2?.message} className="sm:col-span-2">
          <input {...register("address2")} autoComplete="address-line2" className="input" />
        </Field>
        <Field label="Town or city" error={errors.city?.message}>
          <input {...register("city")} autoComplete="address-level2" className="input" />
        </Field>
        <Field label="Postcode" error={errors.postcode?.message}>
          <input {...register("postcode")} autoComplete="postal-code" className="input uppercase" />
        </Field>
        <Field label="VAT number" optional error={errors.vat?.message} className="sm:col-span-2">
          <input {...register("vat")} className="input uppercase" />
        </Field>

        <label className="flex cursor-pointer items-center gap-3 text-[16px] font-semibold sm:col-span-2">
          <input type="checkbox" {...register("otherDelivery")} className="size-5 shrink-0 accent-brand-600" />
          Deliver to a different address
        </label>
        {otherDelivery && (
          <>
            <Field label="Delivery address" error={errors.delivery_address1?.message} className="sm:col-span-2">
              <input {...register("delivery_address1")} autoComplete="shipping address-line1" className="input" />
            </Field>
            <Field label="Delivery address line 2" optional error={errors.delivery_address2?.message} className="sm:col-span-2">
              <input {...register("delivery_address2")} autoComplete="shipping address-line2" className="input" />
            </Field>
            <Field label="Delivery town or city" error={errors.delivery_city?.message}>
              <input {...register("delivery_city")} autoComplete="shipping address-level2" className="input" />
            </Field>
            <Field label="Delivery postcode" error={errors.delivery_postcode?.message}>
              <input {...register("delivery_postcode")} autoComplete="shipping postal-code" className="input uppercase" />
            </Field>
          </>
        )}
      </Group>

      <Group title="Your contact details">
        <Field label="Your name" error={errors.name?.message}>
          <input {...register("name")} autoComplete="name" className="input" />
        </Field>
        <Field label="Job title" optional error={errors.position?.message}>
          <input {...register("position")} autoComplete="organization-title" className="input" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input {...register("email")} type="email" autoComplete="email" className="input" />
        </Field>
        <Field label="Mobile number" error={errors.phone?.message}>
          <input {...register("phone")} type="tel" autoComplete="tel" className="input" />
        </Field>
      </Group>

      {/* Hidden from people and screen readers. Only bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input {...register("website")} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label className="flex cursor-pointer gap-3 rounded-xl bg-brand-50 p-4 text-[16px]">
          <input type="checkbox" {...register("declaration")} className="mt-0.5 size-5 shrink-0 accent-brand-600" />
          <span>I&apos;m authorised to apply for this business, and these details are correct.</span>
        </label>
        {errors.declaration && (
          <p role="alert" className="mt-1 text-xs font-medium text-sale">
            {errors.declaration.message}
          </p>
        )}
      </div>

      <div>
        {problem && (
          <p role="alert" className="mb-4 rounded-xl bg-sale/10 px-4 py-3 text-sm font-semibold text-sale">
            {problem}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className="btn-primary h-14 w-full text-base">
          {isSubmitting && <Loader2 className="size-5 animate-spin" />}
          {isSubmitting ? "Sending your application" : "Send application"}
        </button>
        <p className="mt-3 text-sm text-muted">
          {site.legalName} will use these details to review your application and, if it&apos;s approved, manage your wholesale account. To ask
          about your information or have it deleted, email{" "}
          <a href={`mailto:${site.email}`} className="font-semibold text-brand-600 underline">
            {site.email}
          </a>
          .
        </p>
      </div>
    </form>
  );
}
