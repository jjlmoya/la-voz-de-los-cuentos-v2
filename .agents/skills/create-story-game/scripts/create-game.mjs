import { mkdir, readFile, readdir, writeFile, access } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { githubSettings, publishGame } from './github.mjs';

const { values } = parseArgs({ options: {
  slug: { type: 'string' }, name: { type: 'string' }, directory: { type: 'string' },
  preset: { type: 'string', default: 'blank' }, help: { type: 'boolean' },
  owner: { type: 'string' }, visibility: { type: 'string', default: 'private' },
  'publish-existing': { type: 'boolean' },
} });
if (values.help) {
  console.log('node create-game.mjs --slug game-name --name "Game name" --directory <new-path> [--preset blank|violin] [--owner account] [--visibility private|public] [--publish-existing]');
  process.exit(0);
}
if (!values.slug || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(values.slug)) throw new Error('Provide a lowercase kebab-case --slug.');
if ((!values.name?.trim() && !values['publish-existing']) || !values.directory) throw new Error('--name and --directory are required for new games.');
if (!['blank', 'violin'].includes(values.preset)) throw new Error('Unknown preset.');
const target = resolve(values.directory);
if (values['publish-existing']) {
  const settings = githubSettings(values);
  await publishGame(target, settings);
  process.exit(0);
}
try { await access(target); throw new Error(`Destination already exists: ${target}`); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
execFileSync('git', ['--version'], { stdio: 'ignore' });
const settings = githubSettings(values);
const assets = resolve(dirname(fileURLToPath(import.meta.url)), '../assets');
const tokens = { SLUG: values.slug, NAME_JSON: JSON.stringify(values.name.trim()), MODE: values.preset };
async function copyTree(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const output = join(destination, entry.name.replace(/\.template$/, ''));
    if (entry.isDirectory()) await copyTree(join(source, entry.name), output);
    else {
      const sourceText = await readFile(join(source, entry.name), 'utf8');
      await writeFile(output, sourceText.replace(/__([A-Z_]+)__/g, (match, key) => tokens[key] ?? match));
    }
  }
}
await copyTree(join(assets, 'base'), target);
execFileSync('git', ['init', '--initial-branch=feat/initial-game', target], { stdio: 'inherit' });
try { await publishGame(target, settings); }
catch (error) {
  console.error(`Publication incomplete. Local files preserved at ${target}. Resume with --publish-existing and the same slug, directory and owner.`);
  throw error;
}
console.log(`Created ${target}\nNext: npm install, npm run check, npm run build, npm run pack:check, npm run dev`);
