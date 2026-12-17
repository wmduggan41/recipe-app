"use client";

import { FormEvent, useState } from "react";
import { DraftErrors, LIMITS, MEAL_TYPES, Recipe, RecipeDraft, TIME_UNITS, validateDraft } from "@/lib/recipes";

interface RecipeFormProps {
  initial: RecipeDraft;
  submitLabel: string;
  onSubmit: (fields: Omit<Recipe, "recipe_id">) => Promise<void>;
  onCancel: () => void;
}

const inputCls =
  "w-full rounded-xl border-2 border-silver bg-white px-3 py-2.5 text-smoky placeholder:text-sonic focus:border-kelly focus:outline-none";
const labelCls = "block text-sm font-semibold text-yankees";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-red-700" role="alert">
      {message}
    </p>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-sonic">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Small icon button used to move or remove rows. */
function RowButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sonic hover:bg-ghost hover:text-yankees disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Add/edit form for family recipes. Every field maps to the same shape as the
 * built-in recipes, and validateDraft() cleans it up before saving.
 */
export default function RecipeForm({ initial, submitLabel, onSubmit, onCancel }: RecipeFormProps) {
  const [d, setD] = useState<RecipeDraft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const setField = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) => setD((prev) => ({ ...prev, [key]: value }));
  const setIngredient = (i: number, key: "quantity" | "name", value: string) =>
    setD((prev) => ({ ...prev, ingredients: prev.ingredients.map((row, j) => (j === i ? { ...row, [key]: value } : row)) }));
  const setStep = (i: number, value: string) =>
    setD((prev) => ({ ...prev, instructions: prev.instructions.map((s, j) => (j === i ? value : s)) }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError("");
    const result = validateDraft(d);
    if (!result.ok) {
      setErrors(result.errors);
      // Bring the first problem into view.
      requestAnimationFrame(() => document.querySelector('[role="alert"]')?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSubmit(result.value);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Couldn't save. Check your connection and try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Section title="The basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={labelCls}>
              Recipe name
            </label>
            <input
              id="name"
              value={d.name}
              onChange={(e) => setField("name", e.target.value)}
              maxLength={LIMITS.name}
              placeholder="Grandma's pot roast"
              aria-invalid={Boolean(errors.name)}
              aria-describedby="name-err"
              className={`${inputCls} mt-1 text-lg`}
            />
            <FieldError id="name-err" message={errors.name} />
          </div>

          <div>
            <label htmlFor="meal_type" className={labelCls}>
              Category
            </label>
            <select
              id="meal_type"
              value={d.meal_type}
              onChange={(e) => setField("meal_type", e.target.value)}
              className={`${inputCls} mt-1`}
            >
              {MEAL_TYPES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <FieldError id="meal-err" message={errors.meal_type} />
          </div>

          <div>
            <label htmlFor="label" className={labelCls}>
              Cuisine or main ingredient
            </label>
            <input
              id="label"
              value={d.label}
              onChange={(e) => setField("label", e.target.value)}
              maxLength={LIMITS.label}
              placeholder="Italian, Chicken, Vodka..."
              aria-invalid={Boolean(errors.label)}
              aria-describedby="label-err"
              className={`${inputCls} mt-1`}
            />
            <FieldError id="label-err" message={errors.label} />
          </div>

          <div>
            <label htmlFor="timeValue" className={labelCls}>
              Total time
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="timeValue"
                type="number"
                inputMode="numeric"
                min={1}
                value={d.timeValue}
                onChange={(e) => setField("timeValue", e.target.value)}
                placeholder="45"
                aria-invalid={Boolean(errors.time)}
                aria-describedby="time-err"
                className={inputCls}
              />
              <select
                aria-label="Time unit"
                value={d.timeUnit}
                onChange={(e) => setField("timeUnit", e.target.value)}
                className={`${inputCls} w-28`}
              >
                {TIME_UNITS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <FieldError id="time-err" message={errors.time} />
          </div>

          <div>
            <label htmlFor="servings" className={labelCls}>
              Servings
            </label>
            <input
              id="servings"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              value={d.servings}
              onChange={(e) => setField("servings", e.target.value)}
              aria-invalid={Boolean(errors.servings)}
              aria-describedby="servings-err"
              className={`${inputCls} mt-1`}
            />
            <FieldError id="servings-err" message={errors.servings} />
          </div>
        </div>
      </Section>

      <Section title="Ingredients" hint="One ingredient per line. Put the amount on the left, like “2 cups” and “Whole milk”.">
        <ul className="space-y-2">
          {d.ingredients.map((row, i) => (
            <li key={i} className="flex items-center gap-2">
              <input
                value={row.quantity}
                onChange={(e) => setIngredient(i, "quantity", e.target.value)}
                maxLength={LIMITS.quantity}
                placeholder="Amount"
                aria-label={`Amount for ingredient ${i + 1}`}
                className={`${inputCls} w-24 shrink-0 sm:w-36`}
              />
              <input
                value={row.name}
                onChange={(e) => setIngredient(i, "name", e.target.value)}
                maxLength={LIMITS.ingredient}
                placeholder="Ingredient"
                aria-label={`Ingredient ${i + 1}`}
                className={`${inputCls} min-w-0 flex-1`}
              />
              <div className="flex">
                {/* Reordering takes room a phone doesn't have; it stays on larger screens. */}
                <div className="hidden sm:flex">
                <RowButton label="Move up" disabled={i === 0} onClick={() => setField("ingredients", move(d.ingredients, i, i - 1))}>
                  ↑
                </RowButton>
                <RowButton
                  label="Move down"
                  disabled={i === d.ingredients.length - 1}
                  onClick={() => setField("ingredients", move(d.ingredients, i, i + 1))}
                >
                  ↓
                </RowButton>
                </div>
                <RowButton
                  label={`Remove ingredient ${i + 1}`}
                  disabled={d.ingredients.length === 1}
                  onClick={() => setField("ingredients", d.ingredients.filter((_, j) => j !== i))}
                >
                  ✕
                </RowButton>
              </div>
            </li>
          ))}
        </ul>
        <FieldError id="ing-err" message={errors.ingredients} />
        <button
          type="button"
          onClick={() => setField("ingredients", [...d.ingredients, { quantity: "", name: "" }])}
          disabled={d.ingredients.length >= LIMITS.ingredients}
          className="btn-ghost mt-4"
        >
          ＋ Add ingredient
        </button>
      </Section>

      <Section title="Steps" hint="Short steps are easiest to follow in cook mode. Mention times like “bake 20 minutes” and cook mode adds a timer.">
        <ol className="space-y-3">
          {d.instructions.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-yankees text-sm font-bold text-gold">
                {i + 1}
              </span>
              <textarea
                value={step}
                onChange={(e) => setStep(i, e.target.value)}
                maxLength={LIMITS.step}
                rows={2}
                placeholder={i === 0 ? "Preheat the oven to 350°F." : "What happens next?"}
                aria-label={`Step ${i + 1}`}
                className={`${inputCls} min-w-0 flex-1 resize-y`}
              />
              <div className="flex flex-col">
                <RowButton label="Move step up" disabled={i === 0} onClick={() => setField("instructions", move(d.instructions, i, i - 1))}>
                  ↑
                </RowButton>
                <RowButton
                  label="Move step down"
                  disabled={i === d.instructions.length - 1}
                  onClick={() => setField("instructions", move(d.instructions, i, i + 1))}
                >
                  ↓
                </RowButton>
                <RowButton
                  label={`Remove step ${i + 1}`}
                  disabled={d.instructions.length === 1}
                  onClick={() => setField("instructions", d.instructions.filter((_, j) => j !== i))}
                >
                  ✕
                </RowButton>
              </div>
            </li>
          ))}
        </ol>
        <FieldError id="steps-err" message={errors.instructions} />
        <button
          type="button"
          onClick={() => setField("instructions", [...d.instructions, ""])}
          disabled={d.instructions.length >= LIMITS.steps}
          className="btn-ghost mt-4"
        >
          ＋ Add step
        </button>
      </Section>

      <Section title="Extras" hint="Optional.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tags" className={labelCls}>
              Tags
            </label>
            <input
              id="tags"
              value={d.tags}
              onChange={(e) => setField("tags", e.target.value)}
              placeholder="holiday, kid favorite, grill"
              aria-describedby="tags-err"
              className={`${inputCls} mt-1`}
            />
            <FieldError id="tags-err" message={errors.tags} />
          </div>
          <div>
            <label htmlFor="image_url" className={labelCls}>
              Photo link
            </label>
            <input
              id="image_url"
              type="url"
              inputMode="url"
              value={d.image_url}
              onChange={(e) => setField("image_url", e.target.value)}
              placeholder="https://..."
              aria-describedby="img-err"
              className={`${inputCls} mt-1`}
            />
            <FieldError id="img-err" message={errors.image_url} />
          </div>
        </div>
      </Section>

      {saveError && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          {saveError}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-silver/60 bg-mint/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <button type="submit" disabled={saving} className="btn-primary flex-1 text-lg sm:flex-none">
          {saving ? "Saving..." : submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  );
}
