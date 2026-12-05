"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Crown,
  Heart,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useWishlist } from "@/lib/wishlist";
import { useIsClient } from "@/lib/use-is-client";
import { clearSession } from "@/store/auth-slice";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { label: "Shop all", href: "/products" },
  { label: "Objects", href: "/products?category=Objects" },
  { label: "Lighting", href: "/products?category=Lighting" },
  { label: "Our approach", href: "/#our-approach" },
];

function AccountAvatar({
  name,
  avatar,
  role,
  size,
}: {
  name: string;
  avatar: string | null;
  role: "ADMIN" | "CUSTOMER";
  size: "default" | "lg";
}) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <Avatar
      className={size === "lg" ? "size-10 bg-white" : "size-8 bg-white"}
      size={size}
    >
      {avatar && (
        <AvatarImage
          src={avatar}
          alt={name}
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback
        className={
          size === "lg"
            ? "bg-[#e6e9df] text-sm font-medium text-[#2f493e]"
            : "bg-[#e6e9df] text-xs font-medium text-[#2f493e]"
        }
      >
        {initials}
      </AvatarFallback>
      {role === "ADMIN" && (
        <AvatarBadge className="size-4 bg-[#b38a3e] text-white ring-[#f7f6f2] [&>svg]:size-2.5">
          <Crown aria-hidden="true" />
        </AvatarBadge>
      )}
    </Avatar>
  );
}

export function SiteHeader() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((count, item) => count + item.quantity, 0),
  );
  const cartHydrated = useAppSelector((state) => state.cart.hydrated);
  const wishlistCount = useWishlist().length;
  const hasMounted = useIsClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const visibleCartCount = hasMounted && cartHydrated ? cartCount : 0;

  async function signOut() {
    if (isSigningOut) return;
    setLogoutError("");
    setIsSigningOut(true);
    try {
      await apiRequest("/auth/logout", { method: "POST" }, accessToken);
      dispatch(clearSession());
      setLogoutOpen(false);
      setMobileOpen(false);
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <div className="bg-[#2f493e] px-4 py-2 text-center text-[11px] font-medium tracking-[0.12em] text-white">
          A little more considered. Objects for the everyday.
        </div>
        <header className="sticky top-0 z-30 border-b border-[#e5e3db] bg-[#f7f6f2]/95 backdrop-blur">
          <div className="page-wrap flex h-[76px] items-center justify-between gap-6">
            <SheetTrigger
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              className="inline-flex size-10 items-center justify-center rounded-full text-[#34493e] transition hover:bg-[#ecece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789080] md:hidden"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </SheetTrigger>

            <Link href="/" className="group flex items-center gap-2">
              <span className="font-display text-[27px] leading-none tracking-[-0.06em] text-[#2f493e]">
                forma
              </span>
              <span className="mt-1 hidden text-[9px] font-semibold tracking-[0.18em] text-[#92948b] sm:inline">
                OBJECTS FOR LIVING
              </span>
            </Link>

            <nav className="hidden items-center gap-8 md:flex">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-[13px] text-[#5d625a] transition hover:text-[#2f493e]"
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <Link
                  href="/orders"
                  className="text-[13px] text-[#5d625a] transition hover:text-[#2f493e]"
                >
                  Orders
                </Link>
              )}
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="text-[13px] text-[#5d625a] transition hover:text-[#2f493e]"
                >
                  Admin
                </Link>
              )}
            </nav>

            <div className="flex items-center gap-2">
              {user ? (
                <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Open ${user.name}'s account menu`}
                  className="inline-flex h-10 items-center gap-2 rounded-full px-1.5 pl-1 transition hover:bg-[#ecece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789080]"
                >
                  <AccountAvatar
                    name={user.name}
                    avatar={user.avatar}
                    role={user.role}
                    size="default"
                  />
                  <span className="hidden max-w-28 truncate text-xs font-medium text-[#3d4b42] sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="hidden size-3.5 text-[#777a71] sm:block"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-72 rounded-xl border border-[#e5e3db] bg-[#fffefa] p-1.5 shadow-lg"
                >
                  <div className="flex items-center gap-3 px-2.5 py-3">
                    <AccountAvatar
                      name={user.name}
                      avatar={user.avatar}
                      role={user.role}
                      size="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#303a32]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#777a71]">
                        {user.email}
                      </p>
                    </div>
                    <Badge
                      variant={user.role === "ADMIN" ? "default" : "secondary"}
                      className="shrink-0 px-2 text-[10px]"
                    >
                      {user.role === "ADMIN" ? "Admin" : "Customer"}
                    </Badge>
                  </div>
                  <DropdownMenuSeparator className="mx-1 my-1 bg-[#e5e3db]" />
                  <DropdownMenuItem
                    render={<Link href="/orders" />}
                    className="h-9 cursor-pointer px-2.5 text-[#4c554d]"
                  >
                    <Package className="text-[#788675]" />
                    Order history
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem
                      render={<Link href="/admin" />}
                      className="h-9 cursor-pointer px-2.5 text-[#4c554d]"
                    >
                      <ShieldCheck className="text-[#788675]" />
                      Admin dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="mx-1 my-1 bg-[#e5e3db]" />
                  <DropdownMenuItem
                    variant="destructive"
                    className="h-9 cursor-pointer px-2.5"
                    onClick={() => {
                      setLogoutError("");
                      setLogoutOpen(true);
                    }}
                  >
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="inline-flex size-10 items-center justify-center rounded-full text-[#3d4b42] transition hover:bg-[#ecece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789080]"
                >
                  <UserRound size={19} strokeWidth={1.6} />
                </Link>
              )}
              <Link
                href="/products"
                aria-label="Search products"
                className="inline-flex size-10 items-center justify-center rounded-full text-[#3d4b42] transition hover:bg-[#ecece4]"
              >
                <Search size={19} strokeWidth={1.6} />
              </Link>
              <Link
                href="/wishlist"
                aria-label={`Wishlist, ${wishlistCount} item${wishlistCount === 1 ? "" : "s"}`}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-[#3d4b42] transition hover:bg-[#ecece4]"
              >
                <Heart size={19} strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-[17px] items-center justify-center rounded-full bg-[#2f493e] text-[9px] font-semibold text-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                aria-label={`Shopping bag, ${visibleCartCount} item${visibleCartCount === 1 ? "" : "s"}`}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-[#3d4b42] transition hover:bg-[#ecece4]"
              >
                <ShoppingBag size={19} strokeWidth={1.6} />
                {visibleCartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-[17px] items-center justify-center rounded-full bg-[#2f493e] text-[9px] font-semibold text-white">
                    {visibleCartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

        </header>

        <SheetContent
          side="left"
          showCloseButton={false}
          className="white-scrollbar h-dvh w-[min(88vw,22rem)] gap-0 overflow-y-auto border-[#3b433c] bg-[#1f211e] p-0 text-[#f7f6f2]"
        >
          <SheetHeader className="border-b border-white/10 px-6 py-6">
            <div className="flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="font-display text-3xl tracking-[-0.06em] text-[#f7f6f2]"
              >
                forma
              </Link>
              <SheetClose
                aria-label="Close navigation"
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/10 hover:text-white"
                  />
                }
              >
                <X />
              </SheetClose>
            </div>
            <SheetTitle className="sr-only">Store navigation</SheetTitle>
            <SheetDescription className="text-left text-xs leading-5 text-white/60">
              Considered objects for everyday living.
            </SheetDescription>
          </SheetHeader>

          <nav className="flex flex-1 flex-col px-6 py-5">
            <p className="mb-3 text-[9px] font-semibold tracking-[0.2em] text-white/45">
              EXPLORE
            </p>
            <div className="flex flex-col">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-white/10 py-4 text-[15px] text-white/85 transition hover:text-white"
                >
                  {link.label}
                  <ArrowRight size={16} className="text-white/45" />
                </Link>
              ))}
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <p className="mb-3 text-[9px] font-semibold tracking-[0.2em] text-white/45">
                YOUR ACCOUNT
              </p>
              {user ? (
                <div className="space-y-1">
                  <Link
                    href="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <Package size={17} /> Order history
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                      <ShieldCheck size={17} /> Admin dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setLogoutError("");
                      setLogoutOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <LogOut size={17} /> Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <UserRound size={17} /> Sign in
                </Link>
              )}
            </div>
            <div className="mt-auto pt-12 text-[10px] tracking-[0.12em] text-white/40">
              MADE FOR A SLOWER, SOFTER EVERYDAY
            </div>
          </nav>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={logoutOpen}
        onOpenChange={(open) => {
          if (!isSigningOut) {
            setLogoutOpen(open);
            if (open) setLogoutError("");
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl border border-[#e5e3db] bg-[#fffefa]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
              Sign out?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              Are you sure you want to sign out of your Forma account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          {logoutError && (
            <p
              role="alert"
              className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
            >
              {logoutError}
            </p>
          )}
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel disabled={isSigningOut} className="rounded-lg">
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={isSigningOut}
              onClick={() => void signOut()}
              className="rounded-lg"
            >
              {isSigningOut ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Signing out
                </>
              ) : (
                <>
                  <LogOut />
                  Sign out
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
