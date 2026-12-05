"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CircleAlert,
  Crown,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { formatOrderCurrency, formatOrderDateTime } from "@/lib/orders";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "ADMIN" | "CUSTOMER";
  provider: string;
  createdAt: string;
  totalSpent: string;
  _count: { orders: number };
};

type CustomersState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; customers: AdminCustomer[] };

function initialsFor(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export function AdminCustomersView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const currentUserId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<CustomersState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "CUSTOMER" | "ADMIN">(
    "ALL",
  );

  // Create / Edit dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "ADMIN">("CUSTOMER");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<AdminCustomer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCustomers = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ customers: AdminCustomer[] }>(
        "/admin/customers",
        {},
        token,
      );
      setState({ status: "ready", customers: data.customers ?? [] });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Could not load customers.",
      });
    }
  }, []);

  useEffect(() => {
    if (!currentUserId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ customers: AdminCustomer[] }>("/admin/customers", {}, token)
      .then((data) => {
        if (active) {
          setState({ status: "ready", customers: data.customers ?? [] });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load customers.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [currentUserId]);

  const filteredCustomers = useMemo(() => {
    if (state.status !== "ready") return [];
    const q = query.trim().toLowerCase();
    return state.customers.filter((customer) => {
      if (roleFilter !== "ALL" && customer.role !== roleFilter) return false;
      if (!q) return true;
      return (
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q)
      );
    });
  }, [query, roleFilter, state]);

  function openCreateDialog() {
    setEditing(null);
    setName("");
    setEmail("");
    setRole("CUSTOMER");
    setPassword("");
    setFormError("");
    setFormOpen(true);
  }

  function openEditDialog(customer: AdminCustomer) {
    setEditing(customer);
    setName(customer.name);
    setEmail(customer.email);
    setRole(customer.role);
    setPassword("");
    setFormError("");
    setFormOpen(true);
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = accessTokenRef.current;
    if (!token || saving) return;

    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        const result = await apiRequest<{ customer: AdminCustomer }>(
          `/admin/customers/${encodeURIComponent(editing.id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ name, email, role }),
          },
          token,
        );
        setState((current) => {
          if (current.status !== "ready") return current;
          return {
            status: "ready",
            customers: current.customers.map((entry) =>
              entry.id === editing.id ? result.customer : entry,
            ),
          };
        });
        toast.success(`Updated ${result.customer.name}.`);
      } else {
        const payload: Record<string, string> = { name, email, role };
        if (password.trim()) payload.password = password;
        const result = await apiRequest<{ customer: AdminCustomer }>(
          "/admin/customers",
          {
            method: "POST",
            body: JSON.stringify(payload),
          },
          token,
        );
        setState((current) => {
          if (current.status !== "ready") return current;
          return {
            status: "ready",
            customers: [result.customer, ...current.customers],
          };
        });
        toast.success(`Created account for ${result.customer.name}.`);
      }
      setFormOpen(false);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Could not save customer details.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    const token = accessTokenRef.current;
    if (!token || !deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/admin/customers/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
        token,
      );
      setState((current) => {
        if (current.status !== "ready") return current;
        return {
          status: "ready",
          customers: current.customers.filter(
            (entry) => entry.id !== deleteTarget.id,
          ),
        };
      });
      toast.success(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete account.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading customers" className="space-y-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl bg-[#e6e9df]" />
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load customer accounts
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadCustomers()}
          className="mt-4 rounded-lg border-[#dfc1ba] bg-white text-xs text-[#8f4e45] hover:bg-[#fdf8f6]"
        >
          <RefreshCw size={13} /> Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl tracking-[-0.04em] text-[#344238]">
            Customers
          </h2>
          <p className="mt-2 max-w-lg text-xs leading-5 text-[#85887f]">
            Manage customer and administrator accounts, roles, and purchase history.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreateDialog}
          className="h-10 shrink-0 rounded-lg px-4 text-xs"
        >
          <Plus size={15} /> Add account
        </Button>
      </div>

      {state.customers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-14 text-center">
          <UsersRound className="mx-auto text-[#89917f]" size={26} strokeWidth={1.5} />
          <h3 className="font-display mt-3 text-2xl text-[#344238]">
            No customer accounts yet.
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#777a71]">
            Customer accounts will appear here when shoppers join or when you add one.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#89917f]"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or email…"
                className="h-9 rounded-lg border-[#d9dbd2] bg-[#fffefa] pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["ALL", "CUSTOMER", "ADMIN"] as const).map((option) => {
                const count =
                  option === "ALL"
                    ? state.customers.length
                    : state.customers.filter((c) => c.role === option).length;
                const active = roleFilter === option;
                const label =
                  option === "ALL"
                    ? "All accounts"
                    : option === "ADMIN"
                      ? "Admins"
                      : "Customers";

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRoleFilter(option)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${
                      active
                        ? "border-[#2f493e] bg-[#2f493e] font-medium text-white"
                        : "border-[#dfdfd6] bg-[#fffefa] text-[#5d625a] hover:border-[#bac4b8] hover:text-[#2f3d33]"
                    }`}
                  >
                    {label}
                    <span
                      className={`text-[10px] ${
                        active ? "text-white/75" : "text-[#89917f]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-12 text-center">
              <p className="font-display text-2xl text-[#344238]">
                No matching accounts
              </p>
              <p className="mt-2 text-xs text-[#777a71]">
                Try clearing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCustomers.map((customer) => {
                const isSelf = customer.id === currentUserId;
                return (
                  <article
                    key={customer.id}
                    className="flex flex-col gap-4 rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-4 transition hover:border-[#c8cabf] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <Avatar className="size-12 shrink-0 bg-[#e6e9df]" size="lg">
                        {customer.avatarUrl && (
                          <AvatarImage
                            src={customer.avatarUrl}
                            alt={customer.name}
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <AvatarFallback className="bg-[#e6e9df] text-sm font-medium text-[#2f493e]">
                          {initialsFor(customer.name)}
                        </AvatarFallback>
                        {customer.role === "ADMIN" && (
                          <AvatarBadge className="size-4 bg-[#b38a3e] text-white ring-[#fffefa] [&>svg]:size-2.5">
                            <Crown aria-hidden="true" />
                          </AvatarBadge>
                        )}
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-medium text-[#2f3d33]">
                            {customer.name}
                          </h3>
                          <Badge
                            variant={
                              customer.role === "ADMIN" ? "default" : "secondary"
                            }
                            className="px-2 text-[10px]"
                          >
                            {customer.role === "ADMIN" ? "Admin" : "Customer"}
                          </Badge>
                          <span className="rounded-full border border-[#e2e1d9] bg-[#f7f6f2] px-2 py-0.5 text-[10px] text-[#777a71]">
                            {customer.provider === "google" ? "Google" : "Email"}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] font-medium text-[#4d6857]">
                              (You)
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[#5d625a]">
                          {customer.email}
                        </p>
                        <p className="mt-1 text-[11px] text-[#85887f]">
                          Joined {formatOrderDateTime(customer.createdAt)} ·{" "}
                          {customer._count.orders}{" "}
                          {customer._count.orders === 1 ? "order" : "orders"} ·{" "}
                          <span className="font-medium text-[#2f3d33]">
                            {formatOrderCurrency(customer.totalSpent)} spent
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(customer)}
                        className="h-8 rounded-lg border-[#d9dbd2] bg-[#f7f6f2] px-3 text-xs text-[#2f493e] hover:bg-[#ecece4]"
                      >
                        <Pencil size={13} /> Edit
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSelf}
                        onClick={() => setDeleteTarget(customer)}
                        className="h-8 rounded-lg border-[#e4c9c3] bg-white px-3 text-xs text-[#9b5146] hover:border-[#d5aba2] hover:bg-[#fbf2ef] hover:text-[#7f3c32] disabled:opacity-45"
                      >
                        <Trash2 size={13} /> Delete
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Create / Edit Account Dialog */}
      <AlertDialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!saving) setFormOpen(open);
        }}
      >
        <AlertDialogContent className="rounded-2xl border border-[#e5e3db] bg-[#fffefa]">
          <form onSubmit={(event) => void submitForm(event)}>
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
                {editing ? "Edit account" : "Add account"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs leading-5 text-[#777a71]">
                {editing
                  ? "Update name, email, or store role for this account."
                  : "Create a customer or administrator account. Leave password blank for Google sign-in."}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="my-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cust-name" className="text-xs text-[#555d54]">
                  Full name
                </Label>
                <Input
                  id="cust-name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-10 rounded-lg border-[#d9dbd2] bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-email" className="text-xs text-[#555d54]">
                  Email address
                </Label>
                <Input
                  id="cust-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-10 rounded-lg border-[#d9dbd2] bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-role" className="text-xs text-[#555d54]">
                  Role
                </Label>
                <select
                  id="cust-role"
                  value={role}
                  disabled={editing?.id === currentUserId}
                  onChange={(event) =>
                    setRole(event.target.value as "CUSTOMER" | "ADMIN")
                  }
                  className="h-10 w-full rounded-lg border border-[#d9dbd2] bg-white px-3 text-sm text-[#2f3d33] outline-none disabled:opacity-60"
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="ADMIN">Admin</option>
                </select>
                {editing?.id === currentUserId && (
                  <p className="text-[10px] text-[#85887f]">
                    You cannot change the role of your own active account.
                  </p>
                )}
              </div>

              {!editing && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="cust-password"
                    className="text-xs text-[#555d54]"
                  >
                    Password (optional)
                  </Label>
                  <Input
                    id="cust-password"
                    type="password"
                    minLength={8}
                    placeholder="Min 8 characters, or leave empty for Google login"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-10 rounded-lg border-[#d9dbd2] bg-white"
                  />
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs text-[#9b5146]"
                >
                  {formError}
                </p>
              )}
            </div>

            <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
              <AlertDialogCancel disabled={saving} className="rounded-lg">
                Cancel
              </AlertDialogCancel>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-lg"
              >
                {saving ? (
                  <>
                    <LoaderCircle className="animate-spin" size={14} />
                    Saving
                  </>
                ) : editing ? (
                  "Save changes"
                ) : (
                  "Create account"
                )}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Account Dialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl border border-[#e5e3db] bg-[#fffefa]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
              Delete account?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              {deleteTarget && deleteTarget._count.orders > 0
                ? `"${deleteTarget.name}" has ${deleteTarget._count.orders} order(s) on file and cannot be deleted.`
                : `Are you sure you want to permanently delete "${deleteTarget?.name}" (${deleteTarget?.email})?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel disabled={deleting} className="rounded-lg">
              Cancel
            </AlertDialogCancel>
            {deleteTarget && deleteTarget._count.orders === 0 && (
              <Button
                type="button"
                variant="destructive"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="rounded-lg"
              >
                {deleting ? (
                  <>
                    <LoaderCircle className="animate-spin" size={14} />
                    Deleting
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    Delete account
                  </>
                )}
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
