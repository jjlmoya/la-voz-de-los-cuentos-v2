import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

export function githubSettings({ slug, owner, visibility = 'private' }) {
  if (!['private', 'public'].includes(visibility)) throw new Error('--visibility must be private or public.');
  const account = JSON.parse(run('gh', ['api', 'user'])).login;
  owner ??= account;
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(owner)) throw new Error('Invalid GitHub owner.');
  return { slug, owner, visibility, repository: `${owner}/${slug}` };
}

export async function publishGame(target, settings) {
  const { slug, repository, visibility } = settings;
  const manifest = JSON.parse(await readFile(`${target}/package.json`, 'utf8'));
  if (manifest.name !== `${slug}-workspace`) throw new Error('Destination is not the expected generated game workspace.');
  let origin;
  try { origin = run('git', ['remote', 'get-url', 'origin'], target); } catch {}
  if (origin && ![`https://github.com/${repository}.git`, `https://github.com/${repository}`, `git@github.com:${repository}.git`].includes(origin)) throw new Error('Origin points to a different repository.');
  let exists = false;
  try {
    run('gh', ['api', `repos/${repository}`]);
    exists = true;
  } catch (error) {
    if (!String(error.stderr).includes('HTTP 404')) throw error;
  }
  if (exists && !origin) throw new Error(`GitHub repository ${repository} already exists. Refusing to attach an unrelated repository.`);
  if (origin && !exists) throw new Error('Origin is configured but its GitHub repository is unavailable.');
  let hasCommit = false;
  try { run('git', ['rev-parse', '--verify', 'HEAD'], target); hasCommit = true; } catch {}
  if (!hasCommit) {
    run('git', ['var', 'GIT_AUTHOR_IDENT'], target);
    run('git', ['add', '--all'], target);
    execFileSync('git', ['commit', '-m', 'feat: initialize story game'], { cwd: target, stdio: 'inherit' });
  } else if (run('git', ['status', '--porcelain'], target)) {
    throw new Error('Commit local changes before resuming publication.');
  }
  if (!exists) {
    execFileSync('gh', ['repo', 'create', repository, `--${visibility}`, '--source', target, '--remote', 'origin', '--push'], { stdio: 'inherit' });
  } else {
    execFileSync('git', ['push', '--set-upstream', 'origin', 'HEAD'], { cwd: target, stdio: 'inherit' });
  }
  const remote = JSON.parse(run('gh', ['api', `repos/${repository}`]));
  const branch = run('git', ['branch', '--show-current'], target);
  const head = run('git', ['rev-parse', 'HEAD'], target);
  const remoteHead = run('git', ['ls-remote', 'origin', `refs/heads/${branch}`], target).split(/\s/)[0];
  if (head !== remoteHead) throw new Error('Remote branch does not match the local commit.');
  console.log(`GitHub: ${remote.html_url} (${remote.visibility})\nVerified branch: ${branch}`);
}
