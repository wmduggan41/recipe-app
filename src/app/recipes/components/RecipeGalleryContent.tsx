"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import RecipeCard from "@/app/components/RecipeCard";
import { loadRecipes, Recipe } from "@/lib/recipes";

/** Matches on recipe name, cuisine, tags and ingredient names. */
function matches(recipe: Recipe, query: string): boolean {
  const haystack = [
    recipe.name,
    recipe.label,
    recipe.meal_type,
    ...(recipe.tags ?? []),
    ...recipe.ingredients.map((i) => i.name),
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export default function RecipeGalleryContent() {
  const router = useRouter();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const searchParams = useSearchParams();
  const category = searchParams.get("category")?.toLowerCase().trim();

  useEffect(() => {
    loadRecipes()
      .then(setRecipes)
      .catch((err) => {
        console.error("Error fetching recipes:", err);
        setError(true);
      });
  }, []);

  const shown = useMemo(() => {
    if (!recipes) return [];
    const inCategory =
      category && category !== "all" ? recipes.filter((r) => r.meal_type.toLowerCase() === category) : recipes;
    return query.trim() ? inCategory.filter((r) => matches(r, query)) : inCategory;
  }, [recipes, category, query]);

  if (error) return <p className="text-center text-red-700">Couldn&apos;t load recipes. Check your connection and refresh.</p>;
  if (!recipes) return <p className="text-center text-sonic">Loading recipes...</p>;

  const surprise = () => {
    if (shown.length) router.push(`/recipes/${shown[Math.floor(Math.random() * shown.length)].recipe_id}`);
  };

  return (
    <div>
      <div className="mx-auto mb-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search recipes</span>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sonic" aria-hidden>
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or ingredient (chicken, lime...)"
            className="w-full rounded-full border-2 border-silver bg-white py-2.5 pl-11 pr-4 text-smoky placeholder:text-sonic focus:border-kelly focus:outline-none"
          />
        </label>
        <button onClick={surprise} className="btn-secondary" disabled={!shown.length}>
          🎲 Surprise me
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="text-center text-sonic">
          {query ? `No recipes match “${query}”.` : "No recipes in this category yet."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((recipe) => (
            <RecipeCard key={recipe.recipe_id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
