// Deploy step: stops when origin/main has commits this checkout lacks, because deploying would roll the live site
// back. Runs before and after the build, since someone else may merge while it builds.
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
try {
  git('fetch', '--quiet', 'origin', 'main');
} catch (err) {
  console.error(`Not deploying: could not fetch origin/main (${String(err.stderr ?? err.message).trim()})`);
  process.exit(1);
}
const missing = git('log', '--oneline', 'HEAD..FETCH_HEAD');
if (missing) {
  console.error(`Not deploying: origin/main has commits this checkout lacks. Merge or pull them first:\n${missing}`);
  process.exit(1);
}
