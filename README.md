# Recipe Box

A small personal recipe site built with Next.js, TypeScript, Tailwind, and shadcn/ui.

## Run it

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:4823.

## Recipe files

Each recipe is one file, `content/recipes/<slug>.json`, and follows
`schemas/recipe.schema.json`. The `slug` field must match the file name.

- `ingredients` are listed in the order they are used on the recipe card.
- Each step's `ids` names the ingredients that step adds. A step that adds none,
  such as Serve, has an empty list.

Every file is checked when the site loads it. A file that fails shows its
problems on that recipe's card and page, and the other recipes still display.
