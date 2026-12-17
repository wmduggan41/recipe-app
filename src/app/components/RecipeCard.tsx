import Link from "next/link";
import RecipeImage from "./RecipeImage";
import type { RecipeSummary } from "@/lib/recipes";

export default function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <Link
      href={`/recipes/${recipe.recipe_id}`}
      className="card group flex flex-col overflow-hidden p-3 transition hover:-translate-y-1 hover:shadow-lg hover:ring-2 hover:ring-kelly"
    >
      <div className="relative">
        <RecipeImage
          src={recipe.image_url}
          alt={recipe.name}
          category={recipe.meal_type}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-usc-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-smoky shadow">
          {recipe.meal_type}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3">
        <h2 className="text-xl font-bold leading-snug group-hover:text-yankees">{recipe.name}</h2>
        <div className="mt-2 flex flex-wrap gap-2 text-sm text-sonic">
          <span>⏱ {recipe.time.value} {recipe.time.unit}</span>
          <span aria-hidden>·</span>
          <span>{recipe.label}</span>
        </div>
        {recipe.createdByName && (
          <p className="mt-auto pt-2 text-sm font-medium text-forest">🍀 Added by {recipe.createdByName.split(" ")[0]}</p>
        )}
      </div>
    </Link>
  );
}
