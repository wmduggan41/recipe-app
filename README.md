# Duggan Family Recipes

A recipe box and shared grocery list for the family. Built with Next.js, Tailwind CSS and Firebase, hosted on Vercel.

- Browse the family classics and recipes added by family members
- Sign in with Google, join the family with an invite link, and add or edit recipes
- Tick ingredients to build one grocery list everyone shares in real time
- Cook mode: one step at a time, big text, built-in timers

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the Firebase values
npm run dev                  # http://localhost:3000
```

Without Firebase values the app still runs, with the classics only and a grocery list that stays on your device.

## Firebase setup (one time)

1. **Web app keys:** Firebase console > Project settings > Your apps. Copy them into `.env.local` and into Vercel > Settings > Environment Variables.
2. **Google sign-in:** Authentication > Sign-in method > enable Google. Under Settings > Authorized domains, add your Vercel domain(s).
3. **Realtime Database:** create it, then paste `database.rules.json` into Realtime Database > Rules and publish. The rules keep each family's recipes and list private to its members.

## Adding a built-in recipe

Recipes added in the app need no code. To add one to the built-in classics instead, put `<recipe_id>.json` in `public/recipes/` (copy an existing file for the shape) and add its file name to `public/recipes/recipeList.json`.

## Testing the database rules

With the [Firebase CLI](https://firebase.google.com/docs/cli) installed, `firebase emulators:start --only auth,database` runs a local copy. Set `NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true` in `.env.local` to point the app at it.
