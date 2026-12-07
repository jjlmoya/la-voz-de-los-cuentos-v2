import { readCatalog } from './index.mjs';

try {
  const catalog = await readCatalog();
  const count = catalog.entities.reduce((total, entity) => total + entity.references.length, 0);
  console.log(`${catalog.entities.length} entidades, ${count} referencias cruzadas y ${catalog.stories.length} cuento(s): válidos.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
