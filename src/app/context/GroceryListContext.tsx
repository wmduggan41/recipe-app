"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { onValue, ref, remove, runTransaction, set, update } from "firebase/database";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

// Each family has its own list at households/<id>/groceryList/items; the
// database rules only let members of that family read or change it.
const listPath = (householdId: string) => `households/${householdId}/groceryList/items`;
const MANUAL_SOURCE = "manual";

/** One recipe's (or a manual) contribution to a grocery item. */
export interface GroceryEntry {
  quantity: string;
  detail?: string; // e.g. "finely grated"
  from: string; // recipe name, or "Added by hand"
}

interface StoredItem {
  name: string;
  checked?: boolean;
  entries?: Record<string, GroceryEntry>;
}

export interface GroceryItem {
  key: string;
  name: string;
  checked: boolean;
  entries: Record<string, GroceryEntry>;
}

export interface RecipeRef {
  id: string;
  name: string;
}

export interface IngredientInput {
  name: string;
  quantity: string;
}

/**
 * "Parmesan cheese, finely grated" -> { base: "Parmesan cheese", detail: "finely grated" }.
 * Items are merged on the base name, so the same ingredient from several
 * recipes shows up once on the list.
 */
export function splitIngredientName(name: string): { base: string; detail?: string } {
  const [base, ...rest] = name.split(",");
  const detail = rest.join(",").trim();
  return { base: base.trim(), detail: detail || undefined };
}

/** A Realtime Database-safe key for an ingredient name. */
export function itemKey(name: string): string {
  const slug = splitIngredientName(name)
    .base.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

const entryFor = (source: RecipeRef | null, ing: IngredientInput): GroceryEntry => {
  const { detail } = splitIngredientName(ing.name);
  const entry: GroceryEntry = { quantity: ing.quantity.trim(), from: source ? source.name : "Added by hand" };
  if (detail) entry.detail = detail;
  return entry;
};

/** Removes one source from an item; returns null when nothing is left. */
function withoutSource(item: StoredItem | null, sourceId: string): StoredItem | null {
  if (!item) return null;
  const entries = { ...(item.entries ?? {}) };
  delete entries[sourceId];
  return Object.keys(entries).length ? { ...item, entries } : null;
}

interface GroceryListContextType {
  items: GroceryItem[];
  /** True when the list is shared with the family (false = this device only). */
  synced: boolean;
  isInList: (recipeId: string, ingredientName: string) => boolean;
  addFromRecipe: (recipe: RecipeRef, ingredient: IngredientInput) => void;
  removeFromRecipe: (recipeId: string, ingredientName: string) => void;
  addManual: (ingredient: IngredientInput) => void;
  toggleChecked: (key: string) => void;
  removeItem: (key: string) => void;
  clearChecked: () => void;
  clearList: () => void;
}

const GroceryListContext = createContext<GroceryListContextType | undefined>(undefined);

export const GroceryListProvider = ({ children }: { children: ReactNode }) => {
  const { household } = useAuth();
  const householdId = household?.id ?? null;
  const [stored, setStored] = useState<Record<string, StoredItem>>({});
  const synced = Boolean(householdId);

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !householdId) return;
    setStored({});
    return onValue(ref(db, listPath(householdId)), (snapshot) => setStored(snapshot.val() ?? {}));
  }, [householdId]);

  /** The database to write to, or null for this-device-only mode. */
  const target = useCallback(() => {
    const db = getFirebaseDb();
    return db && householdId ? { db, path: listPath(householdId) } : null;
  }, [householdId]);

  const items = useMemo<GroceryItem[]>(
    () =>
      Object.entries(stored)
        .filter(([, item]) => item && typeof item.name === "string")
        .map(([key, item]) => ({ key, name: item.name, checked: Boolean(item.checked), entries: item.entries ?? {} }))
        .sort((a, b) => Number(a.checked) - Number(b.checked) || a.name.localeCompare(b.name)),
    [stored]
  );

  // Every change is written to the smallest path it touches, so two people
  // editing the list at the same time don't overwrite each other.
  const addEntry = useCallback((sourceId: string, source: RecipeRef | null, ing: IngredientInput) => {
    const key = itemKey(ing.name);
    const name = splitIngredientName(ing.name).base;
    const entry = entryFor(source, ing);
    const t = target();
    if (t) {
      update(ref(t.db, `${t.path}/${key}`), { name, checked: false, [`entries/${sourceId}`]: entry });
    } else {
      setStored((prev) => ({
        ...prev,
        [key]: { name, checked: false, entries: { ...(prev[key]?.entries ?? {}), [sourceId]: entry } },
      }));
    }
  }, [target]);

  const addFromRecipe = useCallback(
    (recipe: RecipeRef, ing: IngredientInput) => addEntry(recipe.id, recipe, ing),
    [addEntry]
  );

  const addManual = useCallback(
    (ing: IngredientInput) => addEntry(`${MANUAL_SOURCE}-${Date.now()}`, null, ing),
    [addEntry]
  );

  const removeFromRecipe = useCallback((recipeId: string, ingredientName: string) => {
    const key = itemKey(ingredientName);
    const t = target();
    if (t) {
      runTransaction(ref(t.db, `${t.path}/${key}`), (item: StoredItem | null) => withoutSource(item, recipeId));
    } else {
      setStored((prev) => {
        const next = { ...prev };
        const item = withoutSource(prev[key] ?? null, recipeId);
        if (item) next[key] = item;
        else delete next[key];
        return next;
      });
    }
  }, [target]);

  const isInList = useCallback(
    (recipeId: string, ingredientName: string) => Boolean(stored[itemKey(ingredientName)]?.entries?.[recipeId]),
    [stored]
  );

  const toggleChecked = useCallback(
    (key: string) => {
      const checked = !stored[key]?.checked;
      const t = target();
      if (t) set(ref(t.db, `${t.path}/${key}/checked`), checked);
      else setStored((prev) => (prev[key] ? { ...prev, [key]: { ...prev[key], checked } } : prev));
    },
    [stored, target]
  );

  const removeKeys = useCallback((keys: string[]) => {
    if (!keys.length) return;
    const t = target();
    if (t) {
      update(ref(t.db, t.path), Object.fromEntries(keys.map((k) => [k, null])));
    } else {
      setStored((prev) => {
        const next = { ...prev };
        keys.forEach((k) => delete next[k]);
        return next;
      });
    }
  }, [target]);

  const removeItem = useCallback((key: string) => removeKeys([key]), [removeKeys]);

  const clearChecked = useCallback(
    () => removeKeys(items.filter((i) => i.checked).map((i) => i.key)),
    [items, removeKeys]
  );

  const clearList = useCallback(() => {
    const t = target();
    if (t) remove(ref(t.db, t.path));
    else setStored({});
  }, [target]);

  return (
    <GroceryListContext.Provider
      value={{
        items,
        synced,
        isInList,
        addFromRecipe,
        removeFromRecipe,
        addManual,
        toggleChecked,
        removeItem,
        clearChecked,
        clearList,
      }}
    >
      {children}
    </GroceryListContext.Provider>
  );
};

export const useGroceryList = () => {
  const context = useContext(GroceryListContext);
  if (!context) throw new Error("useGroceryList must be used within a GroceryListProvider");
  return context;
};

/** "3 cups, finely grated (Lasagna) + 1/2 cup (Chicken Alfredo)" */
export function describeEntries(item: GroceryItem): string {
  return Object.values(item.entries)
    .map((e) => `${e.quantity}${e.detail ? `, ${e.detail}` : ""} (${e.from})`)
    .join(" + ");
}

/** Plain-text version of the list, for sharing by text message or email. */
export function listAsText(items: GroceryItem[]): string {
  const open = items.filter((i) => !i.checked);
  return ["Grocery list", ...open.map((i) => `- ${i.name}: ${describeEntries(i)}`)].join("\n");
}
