// Recipe types, the built-in "family classics" loader, and validation for
// recipes that family members add in the app.

export interface RecipeSummary {
  recipe_id: string;
  name: string;
  meal_type: string;
  label: string;
  time: { value: number; unit: string };
  image_url: string;
  tags?: string[];
  /** Set on recipes added in the app (stored in the family's database). */
  createdBy?: string;
  createdByName?: string;
  createdAt?: number;
  updatedAt?: number;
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

// ---------------------------------------------------------------------------
// Recipes added by family members

export const MEAL_TYPES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Appetizers",
  "Sides",
  "Salads",
  "Soups",
  "Desserts",
  "Drinks",
] as const;
export const TIME_UNITS = ["mins", "hours"] as const;

export const LIMITS = {
  name: 80,
  label: 40,
  quantity: 40,
  ingredient: 80,
  step: 600,
  tags: 8,
  tag: 24,
  ingredients: 50,
  steps: 30,
};

/** What the add/edit form holds, before cleanup. */
export interface RecipeDraft {
  name: string;
  meal_type: string;
  label: string;
  timeValue: string;
  timeUnit: string;
  servings: string;
  ingredients: { quantity: string; name: string }[];
  instructions: string[];
  tags: string;
  image_url: string;
}

export const emptyDraft = (): RecipeDraft => ({
  name: "",
  meal_type: "Dinner",
  label: "",
  timeValue: "",
  timeUnit: "mins",
  servings: "4",
  ingredients: [
    { quantity: "", name: "" },
    { quantity: "", name: "" },
    { quantity: "", name: "" },
  ],
  instructions: ["", ""],
  tags: "",
  image_url: "",
});

export const draftFromRecipe = (r: Recipe): RecipeDraft => ({
  name: r.name,
  meal_type: r.meal_type,
  label: r.label,
  timeValue: String(r.time.value),
  timeUnit: r.time.unit,
  servings: String(r.servings),
  ingredients: r.ingredients.map((i) => ({ ...i })),
  instructions: [...r.instructions],
  tags: (r.tags ?? []).join(", "),
  image_url: r.image_url ?? "",
});

export type DraftErrors = Partial<Record<"name" | "meal_type" | "label" | "time" | "servings" | "ingredients" | "instructions" | "tags" | "image_url", string>>;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
/** "chicken pot pie" -> "Chicken pot pie" (keeps the rest as typed). */
const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * Checks a draft and returns either the cleaned-up recipe fields or the
 * problems to show next to each field. Every family recipe goes through
 * this, so they all have the same shape as the built-in ones.
 */
export function validateDraft(
  d: RecipeDraft
): { ok: true; value: Omit<Recipe, "recipe_id"> } | { ok: false; errors: DraftErrors } {
  const errors: DraftErrors = {};

  const name = capitalize(clean(d.name));
  if (!name) errors.name = "Give the recipe a name.";
  else if (name.length > LIMITS.name) errors.name = `Keep the name under ${LIMITS.name} characters.`;

  const meal_type = MEAL_TYPES.find((m) => m.toLowerCase() === d.meal_type.toLowerCase());
  if (!meal_type) errors.meal_type = "Pick a category.";

  const label = capitalize(clean(d.label));
  if (!label) errors.label = "Add a cuisine or main ingredient, like Italian or Chicken.";
  else if (label.length > LIMITS.label) errors.label = `Keep this under ${LIMITS.label} characters.`;

  const timeValue = Number(d.timeValue);
  const unit = TIME_UNITS.find((u) => u === d.timeUnit) ?? "mins";
  const maxTime = unit === "hours" ? 48 : 1440;
  if (!d.timeValue || !Number.isFinite(timeValue) || timeValue <= 0 || timeValue > maxTime)
    errors.time = `Enter the total time (1 to ${maxTime} ${unit}).`;

  const servings = Number(d.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 100) errors.servings = "Enter a whole number from 1 to 100.";

  const ingredients = d.ingredients
    .map((i) => ({ quantity: clean(i.quantity), name: capitalize(clean(i.name)) }))
    .filter((i) => i.quantity || i.name);
  if (!ingredients.length) errors.ingredients = "Add at least one ingredient.";
  else if (ingredients.some((i) => !i.name)) errors.ingredients = "Every amount needs an ingredient name next to it.";
  else if (ingredients.length > LIMITS.ingredients) errors.ingredients = `Up to ${LIMITS.ingredients} ingredients.`;
  else if (ingredients.some((i) => i.name.length > LIMITS.ingredient || i.quantity.length > LIMITS.quantity))
    errors.ingredients = "One of the ingredients is too long. Split it into two lines.";

  const instructions = d.instructions.map(clean).filter(Boolean).map(capitalize);
  if (!instructions.length) errors.instructions = "Add at least one step.";
  else if (instructions.length > LIMITS.steps) errors.instructions = `Up to ${LIMITS.steps} steps.`;
  else if (instructions.some((s) => s.length > LIMITS.step))
    errors.instructions = `Keep each step under ${LIMITS.step} characters. Split long ones into two steps.`;

  const tags = Array.from(
    new Set(
      d.tags
        .split(",")
        .map((t) => clean(t).toLowerCase())
        .filter(Boolean)
    )
  );
  if (tags.length > LIMITS.tags || tags.some((t) => t.length > LIMITS.tag))
    errors.tags = `Up to ${LIMITS.tags} short tags, separated by commas.`;

  const image_url = d.image_url.trim();
  if (image_url && !/^https:\/\/\S+$/i.test(image_url)) errors.image_url = "Use a full link starting with https://";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      meal_type: meal_type!,
      label,
      time: { value: timeValue, unit },
      servings,
      ingredients,
      instructions,
      tags,
      image_url,
    },
  };
}

/** "Grandma's Pot Roast" -> "grandmas-pot-roast-k3x9" (suffix keeps ids unique). */
export function newRecipeId(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
  return `${slug || "recipe"}-${suffix}`;
}
