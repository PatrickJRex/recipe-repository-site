# Recipe Box

A small personal recipe site built with Next.js, TypeScript, Tailwind, and shadcn/ui.

## Run it

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:4823.

## Pages

- `/` lists the recipes. Filter by course, cuisine, diet, method, tag, or
  favorite. The filters are kept in the address, so a filtered list can be
  shared or reloaded. Favorites are saved in this browser with localStorage.
- `/recipes/<slug>` follows the printed recipe card: a time strip, then a matrix
  with ingredients down the side and steps left to right. Narrow screens show
  each step with its ingredients instead. Printing always uses the matrix.
  The heart on the time strip saves that recipe as a favorite on this device.

In the matrix, a step's cell starts at the first ingredient and ends at the last
one added so far. A step that adds nothing covers every row.

## Offline

A recipe you've opened once with a connection stays readable on that device
without one, as does the recipe list. A recipe you haven't opened shows a page
saying so. Adding and editing need a connection.

The service worker in `public/sw.js` asks the network first, so saved copies are
only shown when the site can't be reached. It keeps a page only if the page is
marked with `data-offline-copy`, which keeps not-found and error pages out.

Browsers allow this only over HTTPS or on `localhost` and `127.0.0.1`. To try
it, use `npm run build && npm start`, open a recipe, stop the server, and reload.

## Adding and editing

`/editor` adds a recipe and `/editor/<slug>` changes one. Both ask for a
password, and saving commits `content/recipes/<slug>.json` through the GitHub
contents API. Reading never needs the password.

Saving stays off until `ADMIN_PASSWORD` and `GITHUB_TOKEN` are set. Photo
search also needs `PIXABAY_API_KEY`. For local work, put them in `.env` or
`.env.local`, which git ignores:

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Any password you choose for the editor. |
| `GITHUB_TOKEN` | A fine-grained GitHub token for the recipe repository only, with read and write access to Contents. |
| `PIXABAY_API_KEY` | A Pixabay API key, used to search photos from the add and edit forms. |

These two are optional and say where recipes are saved:

| Name | Default |
| --- | --- |
| `GITHUB_REPOSITORY` | `PatrickJRex/recipe-repository-site` |
| `GITHUB_BRANCH` | `main` |

The repository must already exist on GitHub and hold `content/recipes/`. Once
`GITHUB_TOKEN` is set, the site reads recipes from that branch, so a saved
recipe appears without a new deploy. If GitHub can't be reached, it shows the
files it was deployed with.

A sign-in lasts 30 days. Changing either secret signs everyone out.

## Recipe files

Each recipe is one file, `content/recipes/<slug>.json`, and follows
`schemas/recipe.schema.json`. The `slug` field must match the file name.

- `ingredients` are listed in the order they are used on the recipe card.
- Each step's `ids` names the ingredients that step adds. A step that adds none,
  such as Serve, has an empty list.
- `photo` is optional. When present it stores a saved photo under
  `content/photos/` and, for Pixabay images, the photographer credit shown on
  the recipe page. The add and edit forms can also upload a JPEG, PNG, or WebP.

Every file is checked when the site loads it. A file that fails shows its
problems on that recipe's card and page, and the other recipes still display.
