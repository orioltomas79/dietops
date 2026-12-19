import { readFile, writeFile } from 'node:fs/promises';
import { compile } from 'json-schema-to-typescript';

const schemas = {
  diet: 'diet.schema.json',
  profile: 'diet-profile.schema.json',
  preferences: 'diet-preferences.schema.json',
  catalog: 'meal-options/meal-options.schema.json',
  ingredients: 'meal-options/ingredients.schema.json',
  shoppingList: 'shopping-list/shopping-list.schema.json',
};

// Compile together so shared references produce one type across features.
const properties = Object.fromEntries(
  Object.entries(schemas).map(([name, $ref]) => [name, { $ref }]),
);
const types = await compile(
  { type: 'object', properties, required: Object.keys(schemas), additionalProperties: false },
  'DataSchemas',
  {
    cwd: 'data',
    bannerComment:
      '// Generated from JSON schemas under data/ by npm run generate:types. Do not edit.',
    ignoreMinAndMaxItems: true, // Ajv checks array lengths.
    style: { singleQuote: true, printWidth: 100 },
  },
);

const output = 'src/data.generated.ts';
if (process.argv.includes('--check')) {
  const current = await readFile(output, 'utf8');
  if (current.replaceAll('\r\n', '\n') !== types) {
    throw new Error('Data types are out of date. Run npm run generate:types.');
  }
} else {
  await writeFile(output, types);
}
