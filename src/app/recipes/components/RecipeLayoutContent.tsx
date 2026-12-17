"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { categoryEmoji } from "@/app/components/CategoryIcon";
import { categoriesOf, loadRecipes } from "@/lib/recipes";

export default function RecipeLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = (searchParams.get("category") || "All").toLowerCase();
  const [categories, setCategories] = useState<string[]>([]);
  const isGallery = pathname === "/recipes";

  // Tabs come from the recipes themselves, so a new meal_type needs no code change.
  useEffect(() => {
    loadRecipes()
      .then((recipes) => setCategories(categoriesOf(recipes)))
      .catch(() => setCategories([]));
  }, []);

  if (!isGallery) return <>{children}</>;

  return (
    <div>
      <h1 className="text-4xl font-bold text-center sm:text-5xl">Recipe Collection</h1>
      <p className="mt-2 text-center text-sonic">Tap a recipe to cook it, or add its ingredients to the list.</p>

      <nav className="mt-6 mb-6 flex flex-wrap justify-center gap-2" aria-label="Recipe categories">
        {["All", ...categories].map((category) => {
          const active = activeCategory === category.toLowerCase();
          return (
            <Link
              key={category}
              href={category === "All" ? "/recipes" : `/recipes?category=${encodeURIComponent(category)}`}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition sm:text-base ${
                active
                  ? "bg-yankees text-gold shadow"
                  : "bg-white text-yankees ring-1 ring-silver hover:ring-2 hover:ring-kelly"
              }`}
            >
              {category !== "All" && <span aria-hidden>{categoryEmoji(category)} </span>}
              {category}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
