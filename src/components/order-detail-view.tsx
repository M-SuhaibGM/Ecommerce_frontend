"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CircleAlert,
  Clock,
  LoaderCircle,
  MapPin,
  Package,
  Pencil,
  RefreshCw,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  canCancelOrder,
  formatOrderCurrency,
  formatOrderDateTime,
  formatOrderReference,
  formatOrderTitle,
  isShippedOrCompleted,
  resolveOrderItemMedia,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";
import { CancelOrderButton } from "@/components/cancel-order-button";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type ShippingAddress = {
  shippingLine1: string;
  shippingLine2: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
};

const SHIPPING_ADDRESS_FIELDS: {
  key: keyof ShippingAddress;
  label: string;
  required: boolean;
  maxLength: number;
  autoComplete: string;
}[] = [
  {
    key: "shippingLine1",
    label: "Address",
    required: true,
    maxLength: 200,
    autoComplete: "address-line1",
  },
  {
    key: "shippingLine2",
    label: "Apartment, suite, etc. (optional)",
    required: false,
    maxLength: 200,
    autoComplete: "address-line2",
  },
  {
    key: "shippingCity",
    label: "City",
    required: true,
    maxLength: 100,
    autoComplete: "address-level2",
  },
  {
    key: "shippingState",
    label: "State / region",
    required: true,
    maxLength: 100,
    autoComplete: "address-level1",
  },
  {
    key: "shippingPostalCode",
    label: "Postal code",
    required: true,
    maxLength: 5,
    autoComplete: "postal-code",
  },
  {
    key: "shippingCountry",
    label: "Country",
    required: true,
    maxLength: 100,
    autoComplete: "country-name",
  },
];

type DetailState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; order: OrderRecord };

const PROGRESS_STEPS: readonly { key: OrderStatus; label: string }[] = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Completed" },
];

export function OrderDetailView({ orderId }: { orderId: string }) {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState<ShippingAddress>({
    shippingLine1: "",
    shippingLine2: "",
    shippingCity: "",
    shippingState: "",
    shippingPostalCode: "",
    shippingCountry: "",
  });
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState("");

  const loadOrder = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ order: OrderRecord }>(
        `/orders/${encodeURIComponent(orderId)}`,
        {},
        token,
      );
      setState({ status: "ready", order: data.order });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not load order details.",
      });
    }
  }, [orderId]);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ order: OrderRecord }>(
      `/orders/${encodeURIComponent(orderId)}`,
      {},
      token,
    )
      .then((data) => {
        if (active) setState({ status: "ready", order: data.order });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load order details.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [orderId, userId]);

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading order" className="space-y-6">
        <div className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6">
          <Skeleton className="h-6 w-28 rounded-full bg-[#e6e9df]" />
          <Skeleton className="mt-4 h-9 w-2/3 bg-[#e6e9df]" />
          <Skeleton className="mt-3 h-4 w-1/2 bg-[#e6e9df]" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Skeleton className="h-64 rounded-xl bg-[#e6e9df]" />
          <Skeleton className="h-64 rounded-xl bg-[#e6e9df]" />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load this order
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadOrder()}
          className="mt-4 rounded-lg border-[#dfc1ba] bg-white text-xs text-[#8f4e45] hover:bg-[#fdf8f6]"
        >
          <RefreshCw size={13} /> Try again
        </Button>
      </div>
    );
  }

  const { order } = state;
  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || savingAddress) return;
    setSavingAddress(true);
    setAddressError("");
    try {
      const result = await apiRequest<{ order: OrderRecord }>(
        `/orders/${encodeURIComponent(order.id)}/address`,
        {
          method: "PATCH",
          body: JSON.stringify(addressDraft),
        },
        accessToken,
      );
      setState({ status: "ready", order: result.order });
      setEditingAddress(false);
    } catch (error) {
      setAddressError(
        error instanceof Error ? error.message : "Could not update the address.",
      );
    } finally {
      setSavingAddress(false);
    }
  }

  const activeStepIndex = PROGRESS_STEPS.findIndex(
    (step) => step.key === order.status,
  );
  const shippingFee = Number(order.shippingFee);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <OrderStatusBadge status={order.status} />
              <span className="font-mono text-xs text-[#89917f]">
                {formatOrderReference(order.id)}
              </span>
            </div>
            <h2 className="font-display mt-3 text-3xl tracking-[-0.04em] text-[#2f3d33] sm:text-4xl">
              {formatOrderTitle(order.items, order.id)}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#777a71]">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} className="text-[#89917f]" />
                Placed {formatOrderDateTime(order.createdAt)}
              </span>
              {order.updatedAt && order.updatedAt !== order.createdAt && (
                <span>Updated {formatOrderDateTime(order.updatedAt)}</span>
              )}
              <span className="font-mono text-[11px] text-[#96998f]">
                ID: {order.id}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <CancelOrderButton
              orderId={order.id}
              status={order.status}
              accessToken={accessToken}
              onCancelled={(updated) => {
                setState({ status: "ready", order: updated })
                setEditingAddress(false);
              }}
            />
            {order.status === "CANCELLED" && (
              <span className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-1.5 text-xs text-[#9b5146]">
                This order has been cancelled.
              </span>
            )}
            <p className="text-[11px] text-[#85887f]">
              {isShippedOrCompleted(order.status)
                ? "Orders cannot be cancelled once shipped or completed."
                : order.status === "CANCELLED"
                  ? "Inventory items were returned to stock."
                  : "Eligible for cancellation while Pending or Confirmed."}
            </p>
          </div>
        </div>

        {order.status !== "CANCELLED" && (
          <div className="mt-7 border-t border-[#efeee8] pt-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PROGRESS_STEPS.map((step, index) => {
                const completed = activeStepIndex >= index;
                const current = activeStepIndex === index;
                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs ${
                      current
                        ? "border-[#2f493e] bg-[#eff2ec] font-medium text-[#2f3d33]"
                        : completed
                          ? "border-[#d8ded2] bg-[#f7f8f4] text-[#405247]"
                          : "border-[#ebeae2] bg-[#faf9f5] text-[#96998f]"
                    }`}
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        completed
                          ? "bg-[#2f493e] text-white"
                          : "border border-[#d6d7ce] bg-white text-[#96998f]"
                      }`}
                    >
                      {completed ? <Check size={12} /> : index + 1}
                    </span>
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6">
          <div className="flex items-center justify-between border-b border-[#efeee8] pb-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#788675]">
              <Package size={14} /> ITEMS ({order.items.length})
            </h3>
          </div>

          <div className="divide-y divide-[#efeee8]">
            {order.items.map((item, index) => {
              const media = resolveOrderItemMedia(item);
              const lineTotal = Number(item.unitPrice) * item.quantity;
              const productHref = item.product?.slug
                ? `/products/${encodeURIComponent(item.product.slug)}`
                : null;

              return (
                <div
                  key={item.id ?? `${item.productName}-${index}`}
                  className="flex items-center gap-4 py-4"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-[#e6e5dc] bg-[#f3f1ea]">
                    <ProductImage
                      src={media.src}
                      fallbackSrc={media.fallbackSrc}
                      alt={item.productName}
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {productHref ? (
                      <Link
                        href={productHref}
                        className="font-display text-lg text-[#2f3d33] hover:text-[#4d6857]"
                      >
                        {item.productName}
                      </Link>
                    ) : (
                      <p className="font-display text-lg text-[#2f3d33]">
                        {item.productName}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[#777a71]">
                      {formatOrderCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#2f3d33]">
                    {formatOrderCurrency(lineTotal)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#788675]">
              ORDER SUMMARY
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#5d625a]">
                <dt>Subtotal</dt>
                <dd>{formatOrderCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#5d625a]">
                <dt>Shipping</dt>
                <dd>
                  {shippingFee === 0
                    ? "Free"
                    : formatOrderCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#efeee8] pt-3 text-base font-semibold text-[#2f3d33]">
                <dt>Total</dt>
                <dd>{formatOrderCurrency(order.total)}</dd>
              </div>
            </dl>
          </section>

          {order.shippingName && (
            <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#788675]">
                  <MapPin size={14} /> SHIPPING DETAILS
                </h3>
                {!editingAddress && canCancelOrder(order.status) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAddressDraft({
                        shippingLine1: order.shippingLine1 ?? "",
                        shippingLine2: order.shippingLine2 ?? "",
                        shippingCity: order.shippingCity ?? "",
                        shippingState: order.shippingState ?? "",
                        shippingPostalCode: order.shippingPostalCode ?? "",
                        shippingCountry: order.shippingCountry ?? "",
                      });
                      setAddressError("");
                      setEditingAddress(true);
                    }}
                    className="h-8 rounded-lg border-[#d8ded2] bg-white px-3 text-xs text-[#405247] hover:bg-[#f7f8f4]"
                  >
                    <Pencil size={13} /> Edit address
                  </Button>
                )}
              </div>
              {editingAddress ? (
                <form onSubmit={saveAddress} className="mt-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {SHIPPING_ADDRESS_FIELDS.map((field) => {
                      const id = `order-${order.id}-${field.key}`;
                      return (
                        <div
                          key={field.key}
                          className={
                            field.key === "shippingLine1" ||
                            field.key === "shippingLine2"
                              ? "sm:col-span-2"
                              : undefined
                          }
                        >
                          <Label
                            htmlFor={id}
                            className="mb-1.5 text-xs text-[#555d54]"
                          >
                            {field.label}
                          </Label>
                          <Input
                            id={id}
                            required={field.required}
                            maxLength={field.maxLength}
                            autoComplete={field.autoComplete}
                            pattern={
                              field.key === "shippingPostalCode"
                                ? "[0-9]{5}"
                                : undefined
                            }
                            inputMode={
                              field.key === "shippingPostalCode"
                                ? "numeric"
                                : undefined
                            }
                            value={addressDraft[field.key]}
                            disabled={savingAddress}
                            onChange={(event) =>
                              setAddressDraft((current) => ({
                                ...current,
                                [field.key]:
                                  field.key === "shippingPostalCode"
                                    ? event.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 5)
                                    : event.target.value,
                              }))
                            }
                            className="h-10 rounded-lg border-[#e2e1d9] bg-white text-sm"
                          />
                        </div>
                      );
                    })}
                  </div>
                  {addressError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
                    >
                      {addressError}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={savingAddress}
                      onClick={() => setEditingAddress(false)}
                      className="h-9 rounded-lg border-[#e2e1d9] bg-white px-3 text-xs"
                    >
                      <X size={13} /> Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={savingAddress}
                      className="h-9 rounded-lg bg-[#2f493e] px-3 text-xs hover:bg-[#24392f]"
                    >
                      {savingAddress ? (
                        <LoaderCircle className="animate-spin" size={13} />
                      ) : (
                        <Save size={13} />
                      )}
                      {savingAddress ? "Saving" : "Save address"}
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="mt-4 space-y-1 text-sm leading-6 text-[#555d54]">
                    <p className="font-medium text-[#2f3d33]">
                      {order.shippingName}
                    </p>
                    {order.shippingPhone && <p>{order.shippingPhone}</p>}
                    {order.shippingLine1 && <p>{order.shippingLine1}</p>}
                    {order.shippingLine2 && <p>{order.shippingLine2}</p>}
                    <p>
                      {[
                        order.shippingCity,
                        order.shippingState,
                        order.shippingPostalCode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {order.shippingCountry && <p>{order.shippingCountry}</p>}
                  </div>
                  {!canCancelOrder(order.status) && order.status !== "CANCELLED" && (
                    <p className="mt-3 text-[11px] leading-5 text-[#85887f]">
                      The address can no longer be changed because this order
                      has shipped.
                    </p>
                  )}
                </>
              )}
            </section>
          )}

          {order.user && (
            <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6">
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#788675]">
                <UserRound size={14} /> CUSTOMER
              </h3>
              <p className="mt-3 text-sm font-medium text-[#2f3d33]">
                {order.user.name}
              </p>
              <p className="text-xs text-[#777a71]">{order.user.email}</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
