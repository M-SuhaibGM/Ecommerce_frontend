"use client";

import Link from "next/link";
import { FormEvent, InputHTMLAttributes, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  LoaderCircle,
  Minus,
  Plus,
} from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, apiRequest } from "@/lib/api";
import { formatPrice, products } from "@/lib/products";
import { useIsClient } from "@/lib/use-is-client";
import { clearCart, removeItem, setQuantity } from "@/store/cart-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ProductImage } from "@/components/product-image";

type ShippingFields = {
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
};

const initialShipping: ShippingFields = {
  shippingName: "",
  shippingPhone: "",
  shippingLine1: "",
  shippingLine2: "",
  shippingCity: "",
  shippingState: "",
  shippingPostalCode: "",
  shippingCountry: "",
};

function nameCharacters(value: string) {
  return value.replace(/[^\p{L}\p{M}\p{Zs}.'’-]/gu, "");
}

function addressCharacters(value: string) {
  return value.replace(/[^\p{L}\p{M}\p{N}\p{Zs}.,#/'’&()-]/gu, "");
}

function phoneDigits(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0092") && digits.length === 14) {
    digits = digits.slice(4);
  } else if (digits.startsWith("92") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

type PlaceOrderResult = {
  id?: string;
  order?: { id?: string };
};

function CheckoutForm() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const hydrated = useAppSelector((state) => state.cart.hydrated);
  const hasMounted = useIsClient();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const [shipping, setShipping] = useState(initialShipping);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const cartProducts = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = cartProducts.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setError("");
    setConfirmation("");
    setSubmitting(true);

    try {
      const result = await apiRequest<PlaceOrderResult>(
        "/orders",
        {
          method: "POST",
          body: JSON.stringify({
            items: cartProducts.map(({ product, quantity }) => ({
              productId: product.id,
              quantity,
            })),
            ...shipping,
            shippingPhone: `+92${shipping.shippingPhone}`,
          }),
        },
        accessToken,
      );
      dispatch(clearCart());
      const orderId = result.order?.id ?? result.id;
      setConfirmation(
        orderId
          ? `Your order ${orderId} has been placed with status pending.`
          : "Your order was accepted. You can find its details in your order history.",
      );
    } catch (requestError) {
      const message =
        requestError instanceof ApiError && requestError.status === 404
          ? "One or more products in your bag are unavailable. Your bag is unchanged."
          : requestError instanceof Error
            ? `${requestError.message} Your bag is unchanged.`
            : "Could not place your order. Your bag is unchanged.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!hasMounted || !hydrated) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading checkout"
        className="page-wrap min-h-[50vh] space-y-8 pb-16 pt-10 md:pt-14"
      >
        <div className="space-y-3 border-b border-[#e2e1d9] pb-7">
          <Skeleton className="h-3 w-20 bg-[#e6e9df]" />
          <Skeleton className="h-12 w-64 max-w-full bg-[#e6e9df]" />
        </div>
        <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24 bg-[#e6e9df]" />
                <Skeleton className="h-11 w-full rounded-sm bg-[#e6e9df]" />
              </div>
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-sm bg-[#e6e9df]" />
        </div>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="page-wrap flex min-h-[52vh] max-w-2xl flex-col items-center justify-center py-16 text-center">
        <CheckCircle2 size={36} className="text-[#718773]" />
        <p className="mt-5 text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          ORDER PLACED
        </p>
        <h1 className="font-display mt-3 text-4xl tracking-[-0.05em] text-[#2f3d33]">
          Thank you.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#777a71]">{confirmation}</p>
        <Link
          href="/orders"
          className="mt-6 text-xs font-medium text-[#405247] underline underline-offset-4"
        >
          View your orders
        </Link>
      </div>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <div className="page-wrap flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
        <h1 className="font-display text-4xl text-[#2f3d33]">Your bag is empty.</h1>
        <p className="mt-3 text-sm text-[#777a71]">
          Add something you love before checking out.
        </p>
        <Link href="/products" className="mt-6 text-xs text-[#405247] underline">
          Browse the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrap pb-16 pt-10 md:pb-24 md:pt-14">
      <nav aria-label="Checkout progress" className="mb-8 max-w-xl">
        <ol className="flex items-center">
          {[
            { label: "Bag", status: "complete" },
            { label: "Shipping", status: "current" },
            { label: "Done", status: "upcoming" },
          ].map((step, index) => (
            <li
              key={step.label}
              aria-current={step.status === "current" ? "step" : undefined}
              className="flex flex-1 items-center last:flex-none"
            >
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`flex size-7 items-center justify-center rounded-full border text-xs ${
                    step.status === "complete"
                      ? "border-[#2f493e] bg-[#2f493e] text-white"
                      : step.status === "current"
                        ? "border-[#2f493e] bg-[#f7f6f2] font-semibold text-[#2f493e]"
                        : "border-[#d9dbd2] text-[#92958b]"
                  }`}
                >
                  {step.status === "complete" ? <Check size={14} /> : index + 1}
                </span>
                <span
                  className={`text-xs ${
                    step.status === "upcoming"
                      ? "text-[#92958b]"
                      : "font-medium text-[#3d473e]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < 2 && (
                <span
                  aria-hidden="true"
                  className={`mx-3 h-px flex-1 ${
                    step.status === "complete"
                      ? "bg-[#2f493e]"
                      : "bg-[#d9dbd2]"
                  }`}
                />
              )}
            </li>
          ))}
        </ol>
      </nav>
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Back to your bag
      </Link>
      <div className="mt-5 border-b border-[#e2e1d9] pb-7">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          CHECKOUT
        </p>
        <h1 className="font-display mt-2 text-5xl tracking-[-0.06em] text-[#2f3d33]">
          Almost home.
        </h1>
      </div>

      <form
        onSubmit={placeOrder}
        className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-16"
      >
        <section>
          <h2 className="font-display text-2xl text-[#344238]">
            Where should we send it?
          </h2>
          <p className="mt-2 text-xs text-[#83867e]">
            We&apos;ll use these details for this order.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field
              id="shippingName"
              label="Full name"
              value={shipping.shippingName}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingName: value }))
              }
              required
              maxLength={120}
              sanitize={nameCharacters}
              helper="Use letters, spaces, apostrophes, periods, or hyphens."
            />
            <Field
              id="shippingPhone"
              label="Phone"
              value={shipping.shippingPhone}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingPhone: value }))
              }
              required
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              autoComplete="tel-national"
              prefix="+92"
              placeholder="3001234567"
              title="Enter exactly 10 digits after +92."
              helper="The +92 country code is fixed; enter 10 digits."
              sanitize={phoneDigits}
            />
            <Field
              id="shippingLine1"
              label="Address"
              value={shipping.shippingLine1}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingLine1: value }))
              }
              required
              className="sm:col-span-2"
              autoComplete="address-line1"
              maxLength={200}
              sanitize={addressCharacters}
              helper="Letters and numbers are allowed (up to 200 characters)."
            />
            <Field
              id="shippingLine2"
              label="Apartment, suite, etc. (optional)"
              value={shipping.shippingLine2}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingLine2: value }))
              }
              className="sm:col-span-2"
              autoComplete="address-line2"
              maxLength={200}
              sanitize={addressCharacters}
            />
            <Field
              id="shippingCity"
              label="City"
              value={shipping.shippingCity}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingCity: value }))
              }
              required
              autoComplete="address-level2"
              maxLength={100}
              sanitize={nameCharacters}
            />
            <Field
              id="shippingState"
              label="State / region"
              value={shipping.shippingState}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingState: value }))
              }
              required
              autoComplete="address-level1"
              maxLength={100}
              sanitize={nameCharacters}
            />
            <Field
              id="shippingPostalCode"
              label="Postal code"
              value={shipping.shippingPostalCode}
              onChange={(value) =>
                setShipping((state) => ({
                  ...state,
                  shippingPostalCode: value,
                }))
              }
              required
              autoComplete="postal-code"
              inputMode="numeric"
              pattern="[0-9]{5}"
              maxLength={5}
              title="Enter exactly 5 digits."
              helper="Enter exactly 5 digits."
              sanitize={(value) => value.replace(/\D/g, "").slice(0, 5)}
            />
            <Field
              id="shippingCountry"
              label="Country"
              value={shipping.shippingCountry}
              onChange={(value) =>
                setShipping((state) => ({ ...state, shippingCountry: value }))
              }
              required
              autoComplete="country-name"
              maxLength={100}
              sanitize={nameCharacters}
            />
          </div>
          <p className="mt-5 max-w-xl text-[11px] leading-5 text-[#92958b]">
            This planning phase does not include online payment. Placing an
            order creates a pending order; payment arrangements happen outside
            the store.
          </p>
        </section>

        <aside className="h-fit rounded-sm border border-[#e2e1d9] bg-[#f1f0eb] p-5 sm:p-6">
          <h2 className="font-display text-2xl text-[#354238]">Your order</h2>
          <div className="mt-5 max-h-60 space-y-4 overflow-auto">
            {cartProducts.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3">
                <div
                  className="relative size-14 shrink-0 overflow-hidden rounded-sm"
                  style={{ backgroundColor: product.color }}
                >
                  <ProductImage
                    src={product.images[0]}
                    fallbackSrc={product.fallbackImage ?? "/images/arc-lamp.svg"}
                    alt=""
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-[#3d473e]">{product.name}</p>
                  <div className="mt-1 flex items-center rounded-full border border-[#deded6]">
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() =>
                        quantity === 1
                          ? dispatch(removeItem(product.id))
                          : dispatch(
                              setQuantity({
                                productId: product.id,
                                quantity: quantity - 1,
                              }),
                            )
                      }
                      className="flex size-7 items-center justify-center text-[#6b7168] hover:text-[#2f493e]"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-5 text-center text-[10px]">{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${product.name} quantity`}
                      disabled={quantity >= product.stock}
                      onClick={() =>
                        dispatch(
                          setQuantity({
                            productId: product.id,
                            quantity: quantity + 1,
                          }),
                        )
                      }
                      className="flex size-7 items-center justify-center text-[#6b7168] hover:text-[#2f493e] disabled:opacity-40"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#4c554c]">
                  {formatPrice(product.price * quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-between border-t border-[#dcdcd3] pt-4 text-sm">
            <span className="text-[#777a71]">Subtotal</span>
            <span className="font-medium text-[#3d473e]">
              {formatPrice(subtotal)}
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-5 text-[#85887f]">
            Shipping and final total are calculated by the store.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-sm border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
            >
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={submitting}
            className="mt-6 h-12 w-full rounded-sm bg-[#2f493e] text-xs hover:bg-[#24392f]"
          >
            {submitting ? (
              <>
                <LoaderCircle className="animate-spin" size={15} />
                Placing order
              </>
            ) : (
              <>
                Place pending order <ArrowRight size={15} />
              </>
            )}
          </Button>
          <p className="mt-3 text-center text-[10px] text-[#92958b]">
            No online payment is collected.
          </p>
        </aside>
      </form>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  required = false,
  className = "",
  autoComplete,
  type = "text",
  inputMode,
  pattern,
  maxLength,
  title,
  prefix,
  placeholder,
  helper,
  sanitize,
}: {
  id: keyof ShippingFields;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
  autoComplete?: string;
  type?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  maxLength?: number;
  title?: string;
  prefix?: string;
  placeholder?: string;
  helper?: string;
  sanitize?: (value: string) => string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={id} className="text-xs text-[#555d54]">
        {label}
      </Label>
      <div className={prefix ? "relative" : undefined}>
        {prefix && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-[#626a60]"
          >
            {prefix}
          </span>
        )}
        <Input
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          pattern={pattern}
          maxLength={maxLength}
          title={title}
          placeholder={placeholder}
          value={value}
          onChange={(event) =>
            onChange(
              sanitize ? sanitize(event.target.value) : event.target.value,
            )
          }
          required={required}
          autoComplete={autoComplete}
          className={`h-11 rounded-sm border-[#d9dbd2] bg-[#fffefa] ${
            prefix ? "pl-12" : ""
          }`}
        />
      </div>
      {helper && <p className="text-[10px] leading-4 text-[#83867e]">{helper}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard>
      <CheckoutForm />
    </AuthGuard>
  );
}
