"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { describeEntries, listAsText, useGroceryList } from "@/app/context/GroceryListContext";

export default function GroceryListPage() {
  const { items, synced, addManual, toggleChecked, removeItem, clearChecked, clearList } = useGroceryList();
  const [newItem, setNewItem] = useState("");
  const [newQty, setNewQty] = useState("");
  const [shareNote, setShareNote] = useState("");

  const checkedCount = items.filter((i) => i.checked).length;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    addManual({ name: newItem.trim(), quantity: newQty.trim() || "1" });
    setNewItem("");
    setNewQty("");
  };

  const handleClearAll = () => {
    if (window.confirm(`Remove all ${items.length} items from the list?`)) clearList();
  };

  const handleShare = async () => {
    const text = listAsText(items);
    try {
      if (navigator.share) {
        await navigator.share({ title: "Grocery list", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareNote("List copied. Paste it into a text or email.");
    } catch {
      // The user closed the share sheet, or clipboard access was refused.
    }
  };

  return (
    <div className="card mx-auto max-w-2xl overflow-hidden print:shadow-none print:border-0">
      <div className="bg-yankees px-6 py-6 text-center print:bg-white">
      <h1 className="text-4xl font-bold !text-gold print:!text-smoky">🛒 Grocery List</h1>
        <p className="mt-1 text-sm text-silver print:hidden">
          {items.length === 0 ? "Nothing on the list yet" : `${items.length - checkedCount} to get · ${checkedCount} in the cart`}
        </p>
      </div>
      <div className="h-1.5 bg-kelly print:hidden" />
      <div className="p-6">
      {!synced && (
        <p className="mb-4 rounded-lg bg-usc-gold/25 px-3 py-2 text-center text-xs text-smoky">
          This list is only on this device.{" "}
          <Link href="/family" className="font-semibold underline">
            Sign in and join your family
          </Link>{" "}
          to share one list.
        </p>
      )}

      <form onSubmit={handleAdd} className="flex gap-2 mb-6 print:hidden">
        <input
          value={newQty}
          onChange={(e) => setNewQty(e.target.value)}
          placeholder="Qty"
          aria-label="Quantity"
          className="w-16 sm:w-20 rounded-full border-2 border-silver px-4 py-2 focus:border-kelly focus:outline-none"
        />
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add an item (paper towels, milk...)"
          aria-label="Item"
          className="min-w-0 flex-1 rounded-full border-2 border-silver px-4 py-2 focus:border-kelly focus:outline-none"
        />
        <button type="submit" className="btn-primary">
          Add
        </button>
      </form>

      {items.length === 0 ? (
        <p className="py-6 text-center text-sonic">Your list is empty. Tick ingredients on a recipe to add them.</p>
      ) : (
        <>
          <ul className="mb-6 divide-y divide-silver/50 rounded-xl border border-silver/60">
            {items.map((item) => (
              <li key={item.key} className="flex items-start gap-3 p-4">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecked(item.key)}
                  aria-label={`Got ${item.name}`}
                  className="mt-1 h-5 w-5 shrink-0 accent-forest"
                />
                <div className={`flex-1 ${item.checked ? "text-sonic line-through" : ""}`}>
                  <div className="font-semibold text-yankees">{item.name}</div>
                  <div className="text-sm text-sonic">{describeEntries(item)}</div>
                </div>
                <button
                  onClick={() => removeItem(item.key)}
                  className="text-sm font-semibold text-sonic hover:text-red-700 print:hidden"
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-4 print:hidden">
            <button
              onClick={() => window.print()}
              className="btn-ghost w-full sm:w-auto"
            >
              🖨️ Print
            </button>
            <button
              onClick={handleShare}
              className="btn-secondary w-full sm:w-auto"
            >
              📤 Share
            </button>
            {checkedCount > 0 && (
              <button
                onClick={clearChecked}
                className="btn-primary w-full sm:w-auto"
              >
                ✔️ Clear {checkedCount} checked
              </button>
            )}
            <button
              onClick={handleClearAll}
              className="w-full rounded-full px-5 py-2.5 font-semibold text-red-700 hover:bg-red-50 sm:w-auto"
            >
              🗑️ Clear all
            </button>
          </div>
          {shareNote && <p className="mt-3 text-center text-sm text-sonic">{shareNote}</p>}
        </>
      )}
      </div>
    </div>
  );
}
