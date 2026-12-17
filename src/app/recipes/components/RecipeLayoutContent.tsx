"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { categoriesOf, loadRecipes } from "@/lib/recipes";

export default function RecipeLayoutContent({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "All";
  const [categories, setCategories] = useState<string[]>([]);

  // Tabs come from the recipes themselves, so a new meal_type needs no code change.
  useEffect(() => {
    loadRecipes()
      .then((recipes) => setCategories(categoriesOf(recipes)))
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold text-center mb-6">Recipe Collection</h1>

      <nav className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-6" aria-label="Recipe categories">
        {["All", ...categories].map((category) => (
          <Link
            key={category}
            href={category === "All" ? "/recipes" : `/recipes?category=${encodeURIComponent(category)}`}
            aria-current={activeCategory.toLowerCase() === category.toLowerCase() ? "page" : undefined}
            className={`px-3 py-2 rounded-lg text-sm sm:text-base transition ${
              activeCategory.toLowerCase() === category.toLowerCase()
                ? "bg-green-700 text-white"
                : "bg-green-500 text-white hover:bg-green-700"
            }`}
          >
            {category}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
