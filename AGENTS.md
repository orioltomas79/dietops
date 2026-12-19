# Repository Guidelines

## Project Structure

Dietops is a React and TypeScript app built with Vite. Start at `src/main.tsx` and `src/App.tsx`. Keep meal planning and shopping list code in their respective folders under `src/features/`. Put shared UI in `src/components/`, reusable hooks in `src/hooks/`, and utilities in `src/lib/`. Static assets such as the favicon live in `public/`.

## Development Commands

Use Node.js from `.nvmrc`. Run commands at the repository root.

- `npm ci` installs dependencies from the lockfile.
- `npm run dev` starts the Vite development server.
- `npm run format` applies Oxfmt. `npm run format:check` reports differences.
- `npm run lint` checks TypeScript and React code with Oxlint.
- `npm test` runs Vitest once. Use `npm run test:watch` during development.
- `npm run generate:types` refreshes `src/data.generated.ts` after schema changes. Commit the generated file with the schemas.
- `npm run build` checks generated types and TypeScript, then builds `dist/`. Serve it with `npm run preview`.

## Coding Style and Naming

Use two-space indentation, single quotes, semicolons, and `import type` for type-only imports in application code. Use PascalCase for components and pair files such as `MealCard.tsx` and `MealCard.module.css`. Use camelCase for helpers and prefix hooks with `use`, as in `useShoppingList`. Keep user-facing text in Spanish.

## Data and Assets

Add meals to `data/meal-options/meals/<slot>.json` with an ID unique within that slot. Provide a matching `data/meal-options/images/<slot>/<id>.svg`. Reference the ID in `data/diet.json` when scheduling the meal.

Define stable IDs, units, stores and optional packaging in `data/meal-options/ingredients.json`. In each meal, pair `"ingredients": { "avena": { "min": 40, "max": 50 }, "skyr": 200 }` with a description like `Avena ({avena}) y skyr ({skyr}).` Use each placeholder once.

The weekly plan determines shopping totals. `data/shopping-list/shopping-list.json` holds store details and the saved selection revision. Keep the revision unchanged for routine menu edits.

## Testing

Place `*.test.ts` and `*.test.tsx` beside the code they cover. Shared setup lives in `src/test/`. Use React Testing Library with jsdom for interactions and Ajv for JSON schema checks. Run `npm test -- diet.test.ts` to check meals or `npm run test:coverage` for the full suite and `coverage/index.html`.

## Commits and Pull Requests

Follow the short, imperative subjects in Git history, such as `Add React hello world app`. In pull requests, describe the change, link relevant issues, and include screenshots for visible changes. Report lint, test, and build results. Pushes to `main` trigger deployment to GitHub Pages.
