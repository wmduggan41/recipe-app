"use client";

import { useRouter } from "next/navigation";
import FamilyGate from "@/app/components/FamilyGate";
import RecipeForm from "@/app/components/RecipeForm";
import { useRecipes } from "@/context/RecipesContext";
import { emptyDraft } from "@/lib/recipes";

export default function NewRecipePage() {
  const router = useRouter();
  const { saveRecipe } = useRecipes();

  return (
    <FamilyGate action="add a recipe">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold">Add a family recipe</h1>
        <p className="mt-2 mb-6 text-sonic">Everyone in your family will see it right away.</p>
        <RecipeForm
          initial={emptyDraft()}
          submitLabel="Save recipe"
          onCancel={() => router.back()}
          onSubmit={async (fields) => {
            const id = await saveRecipe(fields);
            router.replace(`/recipes/${id}`);
          }}
        />
      </div>
    </FamilyGate>
  );
}
