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

## Diet data model

The weekly plan selects recipes by ID. Each recipe specifies how much of each ingredient one meal uses. Dietops uses those same amounts to display the meal and calculate the shopping list.

```mermaid
flowchart TD
    Plan["diet.json · 7 days × 4 slots"] -->|"slot + option ID"| Recipe["Meal option in the slot catalog"]
    Recipe -->|"ingredient ID + amount"| Serving["Ingredient quantity per meal"]
    Ingredient["ingredients.json"] -->|"name and unit"| Serving
    Serving -->|"fill description placeholders"| Card["Meal card"]
    Serving -->|"sum scheduled servings by ID"| Totals["Weekly ingredient totals"]
    Ingredient -->|"storeId and packaging"| List["Shopping list by store"]
    Totals --> List
    Stores["shopping-list.json"] -->|"store names and order"| List
```

### From a weekday to a meal

[`diet.json`](data/diet.json) defines the display order, label and time of each slot in `slots`. The app uses the local weekday to look up `days`, which assigns one option to each of `breakfast`, `lunch`, `afternoon` and `dinner`. The plan repeats weekly.

For example, `days.lunes.breakfast` selects `skyr-avena` from [`breakfast.json`](data/meal-options/meals/breakfast.json). Option IDs are unique within a slot. The slot and ID also identify the [recipe image](data/meal-options/images/breakfast/skyr-avena.svg).

Each key in a recipe's `ingredients` map references a globally unique ID in [`ingredients.json`](data/meal-options/ingredients.json). The recipe supplies a positive number or a `{ min, max }` range. The ingredient supplies the unit, so `"huevo": 2` means two eggs and `"skyr": 200` means 200 g. The app replaces each `{id}` in the description with the formatted quantity.

### From meals to groceries

The [shopping list calculation](src/features/shopping-list/weeklyList.ts) counts every scheduled occurrence of a recipe. It sums minimums and maximums separately, then uses the upper total to round up purchases when needed. Unscheduled recipes contribute nothing.

| Ingredient           | Scheduled amounts in the current plan | Weekly shopping list               |
| -------------------- | ------------------------------------- | ---------------------------------- |
| Oats (`avena`)       | 4 × 40–50 g                           | 160–200 g                          |
| Skyr (`skyr`)        | 4 × 200 g plus 3 × 100 g              | 1,100 g, or 11 containers of 100 g |
| Avocado (`aguacate`) | 3 × ½ avocado                         | 1½ avocados needed, buy 2          |

Each ingredient's `storeId` points to a store in [`shopping-list.json`](data/shopping-list/shopping-list.json). This file holds store details and a `revision` for saved selections. The browser stores checked ingredient IDs with that revision. Routine menu edits preserve checks for ingredients still needed. Changing the revision resets all checks.

### Planning context

[`diet-profile.json`](data/diet-profile.json) describes goals, activity and routines. [`diet-preferences.json`](data/diet-preferences.json) records instructions for planning meals. These files guide menu authors. Editing them alone leaves the displayed schedule unchanged.

Ingredients can also record a reference portion, nested label ingredients and nutrient composition per 100 g. Shopping totals count the product itself, so a vegetable soup's label ingredients do not become separate purchases.

## Change the menu

1. To swap a meal, change the option ID for a weekday and slot in [`data/diet.json`](data/diet.json).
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

Run `npm test` to validate the JSON schemas, recipe references, placeholders and images. After changing a schema, run `npm run generate:types` and include [`src/data.generated.ts`](src/data.generated.ts) with the schema changes. Regular menu edits only need the tests and build.

## Delivery

The [GitHub Actions workflow](.github/workflows/deploy.yml) checks formatting, lint, test coverage and the production build on pull requests and pushes to `main`. Download the `coverage` artifact from a workflow run to inspect uncovered lines. Successful runs on `main` deploy `dist/` to GitHub Pages.

[Dependabot](.github/dependabot.yml) checks npm dependencies and GitHub Actions weekly. Vitest and its coverage provider are grouped so their versions can move together.
