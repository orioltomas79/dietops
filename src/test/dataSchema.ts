import Ajv from 'ajv';
import storeIds from '../../data/store-id.schema.json';

// Both the ingredient and shopping-list schemas reference this relative path.
export const dataSchema = new Ajv({ allErrors: true }).addSchema(
  storeIds,
  '../store-id.schema.json',
);
