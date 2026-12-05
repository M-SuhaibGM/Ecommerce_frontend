"use client";

import { useState } from "react";
import { Ban, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import {
  canCancelOrder,
  isShippedOrCompleted,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function CancelOrderButton({
  orderId,
  status,
  accessToken,
  onCancelled,
  compact = false,
}: {
  orderId: string;
  status: OrderStatus;
  accessToken: string | null;
  onCancelled: (updated: OrderRecord) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  if (status === "CANCELLED") {
    return null;
  }

  if (!canCancelOrder(status)) {
    const reason = isShippedOrCompleted(status)
      ? status === "SHIPPED"
        ? "Cannot cancel after shipping"
        : "Cannot cancel completed order"
      : "Cannot cancel";

    return (
      <span
        title={reason}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#e5e3db] bg-[#f7f6f2] text-[#85887f] ${
          compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
        }`}
      >
        <Ban size={compact ? 12 : 14} className="shrink-0 text-[#9c9f96]" />
        {reason}
      </span>
    );
  }

  async function confirmCancel() {
    if (!accessToken || cancelling) return;
    setCancelling(true);
    setError("");
    try {
      const result = await apiRequest<{ order: OrderRecord }>(
        `/orders/${encodeURIComponent(orderId)}/cancel`,
        { method: "POST" },
        accessToken,
      );
      onCancelled(result.order);
      setOpen(false);
      toast.success("Order cancelled.");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not cancel this order.";
      setError(message);
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={compact ? "sm" : "default"}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className={`border-[#e4c9c3] bg-white text-[#9b5146] hover:border-[#d5aba2] hover:bg-[#fbf2ef] hover:text-[#7f3c32] ${
          compact ? "h-8 rounded-lg px-3 text-xs" : "h-10 rounded-lg px-4 text-xs"
        }`}
      >
        <Ban size={14} />
        Cancel order
      </Button>

      <AlertDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!cancelling) {
            setOpen(nextOpen);
            if (nextOpen) setError("");
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl border border-[#e5e3db] bg-[#fffefa]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
              Cancel this order?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              This will cancel order #{orderId.slice(0, 8).toUpperCase()} and
              return the items to inventory. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
            >
              {error}
            </p>
          )}
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel disabled={cancelling} className="rounded-lg">
              Keep order
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelling}
              onClick={() => void confirmCancel()}
              className="rounded-lg"
            >
              {cancelling ? (
                <>
                  <LoaderCircle className="animate-spin" size={14} />
                  Cancelling
                </>
              ) : (
                <>
                  <Ban size={14} />
                  Yes, cancel order
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
