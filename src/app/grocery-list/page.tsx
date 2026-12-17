"use client";

import { FormEvent, useState } from "react";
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
    <div className="max-w-2xl mx-auto p-6 bg-white text-black shadow-md rounded-md">
      <h1 className="text-4xl font-bold mb-2 text-center">🛒 Grocery List</h1>
      {!synced && (
        <p className="text-center text-xs text-amber-700 mb-4">
          Not connected to the shared list. Changes stay on this device until Firebase is configured.
        </p>
      )}

      <form onSubmit={handleAdd} className="flex gap-2 mb-6 print:hidden">
        <input
          value={newQty}
          onChange={(e) => setNewQty(e.target.value)}
          placeholder="Qty"
          aria-label="Quantity"
          className="w-20 border rounded-lg px-3 py-2"
        />
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add an item (paper towels, milk...)"
          aria-label="Item"
          className="flex-1 border rounded-lg px-3 py-2"
        />
        <button type="submit" className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800">
          Add
        </button>
      </form>

      {items.length === 0 ? (
        <p className="text-center text-gray-600">Your list is empty. Tick ingredients on a recipe to add them.</p>
      ) : (
        <>
          <ul className="divide-y border rounded-lg mb-6">
            {items.map((item) => (
              <li key={item.key} className="flex items-start gap-3 p-4">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecked(item.key)}
                  aria-label={`Got ${item.name}`}
                  className="mt-1 w-5 h-5 accent-green-600 shrink-0"
                />
                <div className={`flex-1 ${item.checked ? "line-through text-gray-400" : ""}`}>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-600">{describeEntries(item)}</div>
                </div>
                <button
                  onClick={() => removeItem(item.key)}
                  className="text-red-500 hover:text-red-700 text-sm print:hidden"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-4 print:hidden">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              🖨️ Print
            </button>
            <button
              onClick={handleShare}
              className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
            >
              📤 Share
            </button>
            {checkedCount > 0 && (
              <button
                onClick={clearChecked}
                className="w-full sm:w-auto px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
              >
                ✔️ Clear {checkedCount} checked
              </button>
            )}
            <button
              onClick={handleClearAll}
              className="w-full sm:w-auto px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              🗑️ Clear all
            </button>
          </div>
          {shareNote && <p className="text-center text-sm text-gray-600 mt-3">{shareNote}</p>}
        </>
      )}
    </div>
  );
}
