"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import FamilyGate from "@/app/components/FamilyGate";
import RecipeForm from "@/app/components/RecipeForm";
import { useRecipes } from "@/context/RecipesContext";
import { draftFromRecipe } from "@/lib/recipes";

export default function EditRecipePage() {
  const router = useRouter();
  const { recipeId } = useParams<{ recipeId: string }>();
  const { getRecipe, canEdit, saveRecipe, loading } = useRecipes();
  const recipe = getRecipe(recipeId);

  return (
    <FamilyGate action="edit recipes">
      {loading ? (
        <p className="text-sonic">Loading...</p>
      ) : !recipe || !canEdit(recipe) ? (
        <div className="card mx-auto max-w-md p-8 text-center">
          <p className="text-sonic">Only the person who added this recipe (or the family organizer) can edit it.</p>
          <Link href={`/recipes/${recipeId}`} className="btn-primary mt-5">
            Back to recipe
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold">Edit {recipe.name}</h1>
          <div className="mt-6">
            <RecipeForm
              initial={draftFromRecipe(recipe)}
              submitLabel="Save changes"
              onCancel={() => router.back()}
              onSubmit={async (fields) => {
                await saveRecipe(fields, recipe.recipe_id);
                router.replace(`/recipes/${recipe.recipe_id}`);
              }}
            />
          </div>
        </div>
      )}
    </FamilyGate>
  );
}
