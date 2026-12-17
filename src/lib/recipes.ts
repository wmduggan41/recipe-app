// Loads the file-based recipes in /public/recipes once per page load and
// shares the result between the gallery and the category tabs.

export interface RecipeSummary {
  recipe_id: string;
  name: string;
  meal_type: string;
  label: string;
  time: { value: number; unit: string };
  image_url: string;
  tags?: string[];
}

export interface Recipe extends RecipeSummary {
  servings: number;
  ingredients: { name: string; quantity: string }[];
  instructions: string[];
  nutrition?: { name: string; value: string }[];
}

let recipesPromise: Promise<Recipe[]> | null = null;

export function loadRecipes(): Promise<Recipe[]> {
  if (!recipesPromise) {
    recipesPromise = (async () => {
      const response = await fetch("/recipes/recipeList.json");
      if (!response.ok) throw new Error("Failed to fetch recipe list");
      const { recipes: files }: { recipes: string[] } = await response.json();
      const loaded = await Promise.all(
        files.map(async (file) => {
          const res = await fetch(`/recipes/${file}`);
          if (!res.ok) throw new Error(`Failed to fetch ${file}`);
          const recipe: Recipe = await res.json();
          return { ...recipe, meal_type: recipe.meal_type.trim() };
        })
      );
      return loaded;
    })();
    // Allow a retry after a network error.
    recipesPromise.catch(() => (recipesPromise = null));
  }
  return recipesPromise;
}

export async function loadRecipe(recipeId: string): Promise<Recipe | null> {
  const response = await fetch(`/recipes/${encodeURIComponent(recipeId)}.json`);
  if (!response.ok) return null;
  return response.json();
}

/** Display order for categories; any new meal_type is added after these. */
const CATEGORY_ORDER = ["Breakfast", "Lunch", "Dinner", "Salads", "Soups", "Desserts", "Drinks"];

export function categoriesOf(recipes: RecipeSummary[]): string[] {
  const present = Array.from(new Set(recipes.map((r) => r.meal_type)));
  const rank = (c: string) => {
    const i = CATEGORY_ORDER.indexOf(c);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  return present.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}
