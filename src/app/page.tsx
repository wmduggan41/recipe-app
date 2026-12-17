import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-3xl font-bold">Welcome to the Duggan Family Recipes</h1>
      <p className="mt-4 text-gray-600">
        Browse family recipes, tick the ingredients you need, and take one shared grocery list to the store.
      </p>
      <Link href="/recipes" className="mt-6 px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-500">
        View Recipes
      </Link>
      <Link href="/grocery-list" className="mt-4 px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-500">
        Grocery List
      </Link>
    </div>
  );
}
