"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import CookMode from "@/app/components/CookMode";
import RecipeImage from "@/app/components/RecipeImage";
import { describeEntries, useGroceryList } from "@/app/context/GroceryListContext";
import { useRecipes } from "@/context/RecipesContext";

export default function RecipePage() {
  const params = useParams<{ recipeId: string }>();
  const recipeId = params?.recipeId;
  const router = useRouter();
  const { getRecipe, loading, canEdit, deleteRecipe } = useRecipes();
  const recipe = recipeId ? getRecipe(recipeId) : undefined;
  const notFound = !loading && !recipe;
  const { items, isInList, addFromRecipe, removeFromRecipe } = useGroceryList();
  const [showList, setShowList] = useState(false);
  const [cooking, setCooking] = useState(false);

  if (notFound)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-5xl" aria-hidden>
          🍽️
        </p>
        <p className="mt-3 text-sonic">We couldn&apos;t find that recipe. Family recipes show up once you&apos;re signed in.</p>
        <Link href="/recipes" className="btn-primary mt-5">
          Back to all recipes
        </Link>
      </div>
    );
  if (!recipe) return <p className="text-sonic">Loading recipe...</p>;

  const recipeRef = { id: recipe.recipe_id, name: recipe.name };
  const addedCount = recipe.ingredients.filter((ing) => isInList(recipe.recipe_id, ing.name)).length;
  const allAdded = addedCount === recipe.ingredients.length;
  const toggleAll = () =>
    recipe.ingredients.forEach((ing) =>
      allAdded ? removeFromRecipe(recipe.recipe_id, ing.name) : addFromRecipe(recipeRef, ing)
    );
  const openCount = items.filter((i) => !i.checked).length;

  return (
    <div className="mx-auto max-w-5xl">
      {cooking && <CookMode title={recipe.name} steps={recipe.instructions} onClose={() => setCooking(false)} />}

      <Link href="/recipes" className="font-semibold text-navy hover:underline">
        ← All recipes
      </Link>

      {/* Header */}
      <div className="mt-4 grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-center">
        <RecipeImage
          src={recipe.image_url}
          alt={recipe.name}
          category={recipe.meal_type}
          className="shadow-md"
          sizes="(min-width: 768px) 55vw, 100vw"
          priority
        />
        <div>
          <span className="rounded-full bg-usc-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-smoky">
            {recipe.meal_type}
          </span>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">{recipe.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip">⏱ {recipe.time.value} {recipe.time.unit}</span>
            <span className="chip">🍽 Serves {recipe.servings}</span>
            <span className="chip">🌎 {recipe.label}</span>
          </div>
          {recipe.createdByName && (
            <p className="mt-3 text-sm font-medium text-forest">🍀 Added by {recipe.createdByName}</p>
          )}
          {recipe.tags && recipe.tags.length > 0 && (
            <p className="mt-3 text-sm text-sonic">{recipe.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join("  ")}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => setCooking(true)} className="btn-primary text-lg">
              👩‍🍳 Start cooking
            </button>
            <button onClick={toggleAll} className="btn-secondary">
              {allAdded ? "Remove from list" : "🛒 Add all to list"}
            </button>
          </div>
          {canEdit(recipe) && (
            <div className="mt-4 flex gap-4 text-sm font-semibold">
              <Link href={`/recipes/${recipe.recipe_id}/edit`} className="text-navy hover:underline">
                ✏️ Edit recipe
              </Link>
              <button
                onClick={async () => {
                  if (!window.confirm(`Delete ${recipe.name} for the whole family? This can't be undone.`)) return;
                  await deleteRecipe(recipe.recipe_id);
                  router.replace("/recipes");
                }}
                className="text-sonic hover:text-red-700"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr]">
        {/* Ingredients */}
        <section className="card h-fit p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-bold">Ingredients</h2>
            <span className="text-sm text-sonic">
              {addedCount}/{recipe.ingredients.length} on list
            </span>
          </div>
          <ul className="mt-3 divide-y divide-silver/50">
            {recipe.ingredients.map((ing, idx) => {
              const checked = isInList(recipe.recipe_id, ing.name);
              return (
                <li key={idx}>
                  <label className="flex cursor-pointer items-center gap-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        e.target.checked ? addFromRecipe(recipeRef, ing) : removeFromRecipe(recipe.recipe_id, ing.name)
                      }
                      className="h-5 w-5 shrink-0 accent-forest"
                      aria-label={`Add ${ing.name} to grocery list`}
                    />
                    <span>
                      <span className="font-semibold text-yankees">{ing.quantity}</span> {ing.name}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-sonic">Tick an ingredient to add it to the family grocery list.</p>
        </section>

        {/* Instructions */}
        <section>
          <h2 className="text-2xl font-bold">Instructions</h2>
          <ol className="mt-4 space-y-4">
            {recipe.instructions.map((step, idx) => (
              <li key={idx} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yankees font-bold text-gold">
                  {idx + 1}
                </span>
                <p className="pt-1.5 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>

          {recipe.nutrition && recipe.nutrition.length > 0 && (
            <details className="card mt-8 p-5">
              <summary className="cursor-pointer font-display text-xl font-bold text-forest">Nutrition facts</summary>
              <ul className="mt-3 grid grid-cols-2 gap-x-6">
                {recipe.nutrition.map((fact, idx) => (
                  <li key={idx} className="flex justify-between border-b border-silver/50 py-2 text-sm">
                    <span className="font-medium">{fact.name}</span>
                    <span className="text-sonic">{fact.value}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>

      {/* Floating grocery list */}
      <button
        onClick={() => setShowList(!showList)}
        className="btn-secondary fixed bottom-6 right-6 z-50 shadow-lg print:hidden"
      >
        {showList ? "✕ Hide list" : `🛒 List (${openCount})`}
      </button>
      {showList && (
        <div className="card fixed bottom-20 right-6 z-40 max-h-[50vh] w-80 overflow-auto p-4 shadow-xl">
          <h2 className="text-xl font-bold">Grocery list</h2>
          {items.length === 0 ? (
            <p className="mt-2 text-sonic">No items yet.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {items.map((item) => (
                <li key={item.key} className={item.checked ? "text-sonic line-through" : ""}>
                  <span className="font-semibold text-yankees">{item.name}</span>{" "}
                  <span className="text-sm text-sonic">{describeEntries(item)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/grocery-list" className="mt-3 block text-sm font-semibold text-navy hover:underline">
            Open full list →
          </Link>
        </div>
      )}
    </div>
  );
}
