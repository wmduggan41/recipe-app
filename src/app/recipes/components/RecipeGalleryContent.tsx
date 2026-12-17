"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import RecipeImage from "@/app/components/RecipeImage";
import { loadRecipes, Recipe } from "@/lib/recipes";

export default function RecipeGalleryContent() {
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState(false);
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

  if (error) return <p className="text-center text-red-600">Couldn&apos;t load recipes. Check your connection and refresh.</p>;
  if (!recipes) return <p className="text-center text-gray-500">Loading recipes...</p>;

  const shown =
    category && category !== "all" ? recipes.filter((r) => r.meal_type.toLowerCase() === category) : recipes;

  if (shown.length === 0) return <p className="text-center text-gray-500">No recipes in this category yet.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {shown.map((recipe) => (
        <Link
          key={recipe.recipe_id}
          href={`/recipes/${recipe.recipe_id}`}
          className="border rounded-lg shadow-md p-4 hover:shadow-lg transition"
        >
          <RecipeImage
            src={recipe.image_url}
            alt={recipe.name}
            category={recipe.meal_type}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
          <h2 className="text-xl font-semibold mt-2">{recipe.name}</h2>
          <p className="text-sm text-gray-600">
            {recipe.label} | {recipe.time.value} {recipe.time.unit}
          </p>
        </Link>
      ))}
    </div>
  );
}
