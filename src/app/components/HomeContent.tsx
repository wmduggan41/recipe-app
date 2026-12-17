"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import RecipeCard from "./RecipeCard";
import { categoryEmoji } from "./CategoryIcon";
import { useRecipes } from "@/context/RecipesContext";
import { categoriesOf } from "@/lib/recipes";

export default function HomeContent() {
  const router = useRouter();
  const { recipes } = useRecipes();

  const dinners = recipes.filter((r) => r.meal_type === "Dinner");
  const surprise = () => {
    const pool = dinners.length ? dinners : recipes;
    if (!pool.length) return;
    router.push(`/recipes/${pool[Math.floor(Math.random() * pool.length)].recipe_id}`);
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-yankees px-6 py-12 text-center text-ghost shadow-lg sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-kelly/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-gold/20 blur-2xl" />
        <p className="relative text-sm font-semibold uppercase tracking-[0.3em] text-kelly">From our kitchen to yours</p>
        <h1 className="relative mt-3 text-4xl font-bold !text-gold sm:text-6xl">Duggan Family Recipes</h1>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-silver">
          The dishes we love, in one place. Pick a recipe, tick what you need, and the grocery list builds itself.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/recipes" className="btn-primary text-lg">
            Browse recipes
          </Link>
          <button onClick={surprise} className="btn-ghost text-lg" disabled={!recipes.length}>
            🎲 What&apos;s for dinner?
          </button>
          <Link href="/recipes/new" className="inline-flex items-center rounded-full px-5 py-2.5 text-lg font-semibold text-kelly underline-offset-4 hover:underline">
            ＋ Add a recipe
          </Link>
          <Link href="/grocery-list" className="inline-flex items-center rounded-full px-5 py-2.5 text-lg font-semibold text-gold underline-offset-4 hover:underline">
            🛒 Grocery list
          </Link>
        </div>
      </section>

      {/* Categories */}
      {recipes.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold">Browse by category</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categoriesOf(recipes).map((c) => (
              <Link
                key={c}
                href={`/recipes?category=${encodeURIComponent(c)}`}
                className="card flex flex-col items-center gap-1 py-5 transition hover:-translate-y-0.5 hover:bg-ghost hover:ring-2 hover:ring-usc-gold"
              >
                <span className="text-4xl" aria-hidden>
                  {categoryEmoji(c)}
                </span>
                <span className="font-semibold text-yankees">{c}</span>
                <span className="text-xs text-sonic">
                  {(() => { const n = recipes.filter((r) => r.meal_type === c).length; return `${n} recipe${n === 1 ? "" : "s"}`; })()}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Family favorites */}
      {recipes.length > 0 && (
        <section>
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold">{recipes.some((r) => r.createdBy) ? "Newest from the family" : "Family favorites"}</h2>
            <Link href="/recipes" className="font-semibold text-navy hover:underline">
              See all {recipes.length} →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.slice(0, 3).map((r) => (
              <RecipeCard key={r.recipe_id} recipe={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
