"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import RecipeImage from "@/app/components/RecipeImage";
import { describeEntries, useGroceryList } from "@/app/context/GroceryListContext";
import { loadRecipe, Recipe } from "@/lib/recipes";

export default function RecipePage() {
  const params = useParams<{ recipeId: string }>();
  const recipeId = params?.recipeId;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [notFound, setNotFound] = useState(false);
  const { items, isInList, addFromRecipe, removeFromRecipe } = useGroceryList();
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    if (!recipeId) return;
    loadRecipe(recipeId)
      .then((data) => (data ? setRecipe(data) : setNotFound(true)))
      .catch(() => setNotFound(true));
  }, [recipeId]);

  if (notFound)
    return (
      <div className="text-center">
        <p className="text-gray-600 mb-4">We couldn&apos;t find that recipe.</p>
        <Link href="/recipes" className="text-green-700 underline">
          Back to all recipes
        </Link>
      </div>
    );
  if (!recipe) return <p className="text-gray-500">Loading recipe...</p>;

  const recipeRef = { id: recipe.recipe_id, name: recipe.name };
  const allAdded = recipe.ingredients.every((ing) => isInList(recipe.recipe_id, ing.name));
  const toggleAll = () =>
    recipe.ingredients.forEach((ing) =>
      allAdded ? removeFromRecipe(recipe.recipe_id, ing.name) : addFromRecipe(recipeRef, ing)
    );

  return (
    <div className="max-w-2xl mx-auto p-6 relative">
      <button
        onClick={() => setShowList(!showList)}
        className="fixed bottom-6 right-6 bg-green-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-green-700 z-50"
      >
        {showList ? "➖ Hide list" : `🛒 View list (${items.length})`}
      </button>

      {showList && (
        <div className="fixed bottom-20 right-6 bg-white text-black border border-gray-300 shadow-xl rounded-lg p-4 w-80 max-h-[50vh] overflow-auto z-40">
          <h2 className="text-xl font-semibold mb-2">Grocery List</h2>
          {items.length === 0 ? (
            <p className="text-gray-500">No items selected.</p>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.key} className={item.checked ? "line-through text-gray-400" : ""}>
                  <span className="font-medium">{item.name}</span>{" "}
                  <span className="text-sm text-gray-600">{describeEntries(item)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/grocery-list" className="block mt-3 text-sm text-green-700 underline">
            Open full list
          </Link>
        </div>
      )}

      <h1 className="text-4xl font-bold mb-2">{recipe.name}</h1>
      <RecipeImage
        src={recipe.image_url}
        alt={recipe.name}
        category={recipe.meal_type}
        className="mt-4"
        sizes="(min-width: 672px) 640px, 100vw"
        priority
      />
      <p className="text-lg text-gray-700 mt-2">
        {recipe.label} | {recipe.time.value} {recipe.time.unit} | Serves {recipe.servings}
      </p>

      <div className="flex items-center justify-between mt-6">
        <h2 className="text-2xl font-semibold">Ingredients</h2>
        <button onClick={toggleAll} className="text-sm px-3 py-1 rounded-lg bg-green-700 text-white hover:bg-green-800">
          {allAdded ? "Remove all from list" : "Add all to list"}
        </button>
      </div>
      <ul className="pl-0 mt-2 border-t border-gray-200">
        <li className="flex justify-between font-semibold text-gray-800 border-b py-2">
          <span>Ingredient</span>
          <span className="text-sm text-gray-500">On grocery list</span>
        </li>
        {recipe.ingredients.map((ing, idx) => (
          <li key={idx}>
            <label className="flex justify-between items-center border-b py-2 cursor-pointer">
              <span>
                {ing.quantity} {ing.name}
              </span>
              <input
                type="checkbox"
                checked={isInList(recipe.recipe_id, ing.name)}
                onChange={(e) =>
                  e.target.checked ? addFromRecipe(recipeRef, ing) : removeFromRecipe(recipe.recipe_id, ing.name)
                }
                className="w-5 h-5 accent-green-600"
              />
            </label>
          </li>
        ))}
      </ul>

      <h2 className="text-2xl font-semibold mt-6">Instructions</h2>
      <ol className="list-decimal pl-6">
        {recipe.instructions.map((step, idx) => (
          <li key={idx} className="mb-2">
            {step}
          </li>
        ))}
      </ol>

      {recipe.nutrition && recipe.nutrition.length > 0 && (
        <div className="mt-6">
          <h2 className="text-2xl font-semibold mb-3">Nutritional Facts</h2>
          <ul className="w-full max-w-md mx-auto border border-gray-300 rounded-lg p-4">
            {recipe.nutrition.map((fact, idx) => (
              <li key={idx} className="flex justify-between border-b last:border-b-0 py-2">
                <span className="font-medium">{fact.name}</span>
                <span>{fact.value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link
        href="/recipes"
        className="mt-6 inline-block px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
      >
        ⬅ All recipes
      </Link>
    </div>
  );
}
