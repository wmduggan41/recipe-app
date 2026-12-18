"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGroceryList } from "@/app/context/GroceryListContext";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { href: "/recipes", label: "Recipes" },
  { href: "/grocery-list", label: "Grocery list" },
];

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const { items } = useGroceryList();
  const { user, available } = useAuth();
  const openItems = items.filter((i) => !i.checked).length;

  return (
    <header className="bg-yankees text-ghost print:hidden">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-3xl" aria-hidden>
            🍀
          </span>
          <span className="font-display text-2xl font-bold text-gold leading-none">
            Duggan Family <span className="text-ghost">Recipes</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-base">
          {NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-4 py-2 font-semibold transition ${
                  active ? "bg-gold text-yankees" : "text-ghost hover:bg-white/10"
                }`}
              >
                {label}
                {href === "/grocery-list" && openItems > 0 && (
                  <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-kelly px-1.5 text-xs font-bold text-smoky">
                    {openItems}
                  </span>
                )}
              </Link>
            );
          })}
          {available && (
            <Link
              href="/family"
              aria-label={user ? "Your family" : "Sign in"}
              aria-current={pathname.startsWith("/family") ? "page" : undefined}
              className={`flex h-10 min-w-10 items-center justify-center rounded-full px-3 font-semibold transition ${
                user ? "bg-kelly text-smoky hover:bg-gold" : "text-ghost ring-1 ring-ghost/40 hover:bg-white/10"
              }`}
            >
              {user ? (user.displayName ?? user.email ?? "?").charAt(0).toUpperCase() : "Sign in"}
            </Link>
          )}
        </nav>
      </div>
      {/* Kelly green and gold stripe under the header */}
      <div className="h-1.5 bg-kelly" />
      <div className="h-1 bg-gold" />
    </header>
  );
}
