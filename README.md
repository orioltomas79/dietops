# Dietops

Dietops displays a weekly meal plan, a catalog of meal options and a shopping list grouped by store. The interface is in Spanish. The app runs in the browser and saves shopping selections in local storage.

## Run locally

Use the Node.js version in [`.nvmrc`](.nvmrc). With nvm, run `nvm install` and `nvm use` from the repository root. With nvm-windows, pass the version from the file to both commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The three views use hash routes so they work on static hosting without server rewrites.

| Route        | View                                           |
| ------------ | ---------------------------------------------- |
| `#/plan`     | Meals for the selected local date              |
| `#/opciones` | All recipes, filterable by meal slot           |
| `#/compra`   | Weekly totals and products marked for purchase |

## Check a change

| Command                 | Purpose                                                                        |
| ----------------------- | ------------------------------------------------------------------------------ |
| `npm run format`        | Apply Oxfmt to supported files.                                                |
| `npm run format:check`  | Check formatting without rewriting files.                                      |
| `npm run lint`          | Run Oxlint.                                                                    |
| `npm test`              | Run Vitest once. Append `-- shoppingList.test.ts` to focus on shopping totals. |
| `npm run test:watch`    | Rerun affected tests while editing.                                            |
| `npm run test:coverage` | Print V8 coverage and write the HTML report to `coverage/index.html`.          |
| `npm run build`         | Check generated types, run TypeScript and build the site in `dist/`.           |
| `npm run preview`       | Serve the last production build locally.                                       |

Coverage includes application TypeScript and excludes tests, test helpers and generated types. It is reported without a minimum threshold.

## Change the menu

1. To swap a meal, change the option ID for a weekday and slot in [`data/diet.json`](data/diet.json). For example, `days.lunes.breakfast` refers to an ID in [`breakfast.json`](data/meal-options/meals/breakfast.json).
2. To add a recipe, edit `data/meal-options/meals/<slot>.json` and add a matching `data/meal-options/images/<slot>/<id>.svg`. Give each ingredient an amount in its catalog unit. Include its placeholder exactly once in the description.
3. For a new ingredient, define a stable ID, unit and store in [`ingredients.json`](data/meal-options/ingredients.json). Add packaging details when the shopping list should round up to whole packs.

A recipe can mix fixed quantities and ranges.

```json
{
  "id": "skyr-con-avena",
  "title": "Skyr con avena",
  "description": "Skyr ({skyr}) y avena ({avena}).",
  "ingredients": { "skyr": 200, "avena": { "min": 40, "max": 50 } }
}
```

The meal plan resolves each scheduled option in `src/features/meal-plan/`. The shopping list in `src/features/shopping-list/` sums those amounts over seven days before rounding purchases. Scheduling the example twice adds 400 g of skyr and 80–100 g of oats. Store names and the saved selection revision live in [`shopping-list.json`](data/shopping-list/shopping-list.json). Keep that revision stable to preserve selections across menu edits.

After changing JSON schemas, run `npm run generate:types` and include `src/data.generated.ts` with the schema changes. Regular menu edits only need the tests and build.

## Delivery

The [GitHub Actions workflow](.github/workflows/deploy.yml) checks formatting, lint, test coverage and the production build on pull requests and pushes to `main`. Download the `coverage` artifact from a workflow run to inspect uncovered lines. Successful runs on `main` deploy `dist/` to GitHub Pages.

[Dependabot](.github/dependabot.yml) checks npm dependencies and GitHub Actions weekly. Vitest and its coverage provider are grouped so their versions can move together.
