"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onValue, ref, remove, serverTimestamp, set } from "firebase/database";
import { getFirebaseDb } from "@/lib/firebase";
import { loadRecipes, newRecipeId, Recipe } from "@/lib/recipes";
import { useAuth } from "./AuthContext";

interface RecipesContextType {
  /** Built-in classics plus the family's own recipes, newest family recipes first. */
  recipes: Recipe[];
  loading: boolean;
  error: boolean;
  getRecipe: (id: string) => Recipe | undefined;
  isFamilyRecipe: (recipe: Recipe) => boolean;
  canEdit: (recipe: Recipe) => boolean;
  saveRecipe: (fields: Omit<Recipe, "recipe_id">, existingId?: string) => Promise<string>;
  deleteRecipe: (id: string) => Promise<void>;
}

const RecipesContext = createContext<RecipesContextType | undefined>(undefined);

const recipesPath = (householdId: string) => `households/${householdId}/recipes`;

export function RecipesProvider({ children }: { children: React.ReactNode }) {
  const { user, household, isOwner, familyReady } = useAuth();
  const householdId = household?.id ?? null;
  const [classics, setClassics] = useState<Recipe[] | null>(null);
  const [family, setFamily] = useState<Record<string, Recipe>>({});
  const [familyLoaded, setFamilyLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadRecipes()
      .then(setClassics)
      .catch((err) => {
        console.error("Error loading recipes:", err);
        setError(true);
        setClassics([]);
      });
  }, []);

  useEffect(() => {
    const db = getFirebaseDb();
    setFamily({});
    if (!db || !householdId) {
      setFamilyLoaded(true);
      return;
    }
    setFamilyLoaded(false);
    return onValue(
      ref(db, recipesPath(householdId)),
      (snap) => {
        setFamily(snap.val() ?? {});
        setFamilyLoaded(true);
      },
      () => setFamilyLoaded(true)
    );
  }, [householdId]);

  const recipes = useMemo(() => {
    const own = Object.values(family)
      .filter((r) => r && r.recipe_id && r.name)
      .map((r) => ({ ...r, ingredients: r.ingredients ?? [], instructions: r.instructions ?? [], tags: r.tags ?? [] }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return [...own, ...(classics ?? [])];
  }, [family, classics]);

  const getRecipe = useCallback((id: string) => recipes.find((r) => r.recipe_id === id), [recipes]);
  const isFamilyRecipe = useCallback((r: Recipe) => Boolean(r.createdBy), []);
  const canEdit = useCallback(
    (r: Recipe) => Boolean(user && r.createdBy && (r.createdBy === user.uid || isOwner)),
    [user, isOwner]
  );

  const saveRecipe = useCallback(
    async (fields: Omit<Recipe, "recipe_id">, existingId?: string) => {
      const db = getFirebaseDb();
      if (!db || !user || !householdId) throw new Error("Sign in and join your family to save recipes.");
      const existing = existingId ? family[existingId] : undefined;
      const id = existingId ?? newRecipeId(fields.name);
      const record = {
        ...fields,
        recipe_id: id,
        createdBy: existing?.createdBy ?? user.uid,
        createdByName: existing?.createdByName ?? (user.displayName || "Family member"),
        createdAt: existing?.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await set(ref(db, `${recipesPath(householdId)}/${id}`), record);
      return id;
    },
    [user, householdId, family]
  );

  const deleteRecipe = useCallback(
    async (id: string) => {
      const db = getFirebaseDb();
      if (!db || !householdId) return;
      await remove(ref(db, `${recipesPath(householdId)}/${id}`));
    },
    [householdId]
  );

  return (
    <RecipesContext.Provider
      value={{
        recipes,
        loading: classics === null || !familyReady || !familyLoaded,
        error,
        getRecipe,
        isFamilyRecipe,
        canEdit,
        saveRecipe,
        deleteRecipe,
      }}
    >
      {children}
    </RecipesContext.Provider>
  );
}

export const useRecipes = () => {
  const context = useContext(RecipesContext);
  if (!context) throw new Error("useRecipes must be used within a RecipesProvider");
  return context;
};
