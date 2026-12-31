# Recipe Box

A small recipe site for our home kitchen, built with Next.js, TypeScript,
Tailwind, and shadcn/ui. Each recipe is one JSON file in the repository. Anyone
with the link can read them. Adding and editing need a password.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:4823. No secrets are needed to read recipes.

To run the production build instead, which is also how to try offline reading:

```bash
npm run build
npm start
```

`npm run typecheck` and `npm run lint` check the code.

## The two secrets

The editor saves by committing to a GitHub repository. Saving stays off, and the
editor says it isn't set up, until both of these are set.

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Any password you choose. The editor asks for it. |
| `GITHUB_TOKEN` | A GitHub token that can write to the recipe repository. |

Never commit either one.

- **Locally:** put them in a `.env.local` file in this folder, which git ignores,
  then restart the server.

  ```bash
  ADMIN_PASSWORD=
  GITHUB_TOKEN=
  ```

- **On the published site:** add them under
  [Apps > App Secrets](https://cursor.com/dashboard/apps/security/secrets),
  then publish the site again so it picks them up.

### Get the GitHub token

1. Create the repository on GitHub if it doesn't exist yet. The default is
   `PatrickJRex/recipe-repository-site`.
2. Push this project to its `main` branch, so that it holds `content/recipes/`.
3. On GitHub, open **Settings > Developer settings > Personal access tokens >
   Fine-grained tokens** and generate a new token.
4. Under **Repository access**, choose **Only select repositories** and pick the
   recipe repository.
5. Under **Permissions > Repository permissions**, set **Contents** to **Read and
   write**.

The token expires on the date you choose. When it does, make a new one and
replace `GITHUB_TOKEN`.

### Saving somewhere else

Two optional variables change where recipes are saved:

| Name | Default |
| --- | --- |
| `GITHUB_REPOSITORY` | `PatrickJRex/recipe-repository-site` |
| `GITHUB_BRANCH` | `main` |

## Pages

- `/` lists the recipes. Filter by course, cuisine, diet, method, tag, or
  favorite. The filters are kept in the address, so a filtered list can be
  shared or reloaded.
- `/recipes/<slug>` follows the printed recipe card: a time strip, then a matrix
  with ingredients down the side and steps left to right. Narrow screens show
  each step with its ingredients instead. Printing always uses the matrix.
- `/editor` adds a recipe and `/editor/<slug>` changes one. Both ask for the
  password, and saving commits `content/recipes/<slug>.json` through the GitHub
  contents API. A sign-in lasts 30 days. Changing either secret signs everyone
  out.

In the matrix, a step's cell starts at the first ingredient and ends at the last
one added so far. A step that adds nothing covers every row.

Once `GITHUB_TOKEN` is set, the site reads recipes from the GitHub branch, so a
saved recipe appears without publishing again. If GitHub can't be reached, it
shows the files it was published with.

## Offline

A recipe you've opened once with a connection stays readable on that device
without one, as does the recipe list. A recipe you haven't opened shows a page
saying so. Adding and editing need a connection.

The service worker in `public/sw.js` asks the network first, so saved copies are
only shown when the site can't be reached. It keeps a page only if the page is
marked with `data-offline-copy`, which keeps not-found and error pages out.

Browsers allow this only over HTTPS or on `localhost` and `127.0.0.1`. To try
it, use `npm run build && npm start`, open a recipe, stop the server, and reload.

## Recipe files

Each recipe is one file, `content/recipes/<slug>.json`, and follows
`schemas/recipe.schema.json`. The `slug` field must match the file name.

- `ingredients` are listed in the order they are used on the recipe card.
- Each step's `ids` names the ingredients that step adds. A step that adds none,
  such as Serve, has an empty list.

Every file is checked when the site loads it. A file that fails shows its
problems on that recipe's card and page, and the other recipes still display.
