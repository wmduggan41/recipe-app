# Duggan Family Recipe App

Family recipes and one shared grocery list. Built with Next.js 15, Tailwind CSS 4 and Firebase.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Firebase web-app config
   (Firebase console > Project settings > General > Your apps). On Vercel, add the same
   variables under Project > Settings > Environment Variables.
3. `npm run dev` and open http://localhost:3000

Without the Firebase variables the app still builds and runs; the grocery list then lives
only on the current device.

## How it is organized

```
public/recipes/
  recipeList.json              -> list of recipe files to load
  <recipe_id>.json             -> one file per recipe
src/lib/
  firebase.ts                  -> lazy, browser-only Firebase setup
  recipes.ts                   -> recipe types, loading, and category list
src/context/AuthContext.tsx    -> signed-in user (sign-in UI comes in phase 2)
src/app/
  layout.tsx                   -> header, nav, footer, providers
  page.tsx                     -> home page
  components/RecipeImage.tsx   -> recipe photo or "no photo yet" tile
  context/GroceryListContext.tsx -> shared grocery list (Realtime Database)
  grocery-list/page.tsx        -> list with check-off, add item, share, print
  recipes/                     -> gallery with category tabs, and [recipeId] detail page
```

### Adding a recipe

Add `<recipe_id>.json` to `public/recipes/` (copy an existing one for the shape), add the
file name to `recipeList.json`, and set `meal_type` to the category it belongs in. A new
`meal_type` gets its own tab automatically. Leave `image_url` empty until there is a photo.

### Grocery list data

Items are stored at `groceryLists/shared/items/<ingredient-key>` in the Realtime Database.
The same ingredient from several recipes is merged into one item, with one entry per recipe.
Each change writes only the item it touches.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
