import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');
const require = createRequire(import.meta.url);

/**
 * Formats extracted code and data files under `targetDir` using the local Biome CLI.
 * Syntax errors in individual third-party files are skipped so they never fail a mining run.
 */
export default function formatOutput(targetDir) {
  if (!existsSync(targetDir)) return;

  const biomeBin = require.resolve('@biomejs/biome/bin/biome');
  const args = [
    biomeBin,
    'format',
    '--config-path',
    repoRoot,
    '--write',
    '--skip-parse-errors',
    '--no-errors-on-unmatched',
    targetDir,
  ];

  const result = spawnSync(process.execPath, args, {
    cwd: repoRoot,
    stdio: 'inherit',
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Biome format failed with exit code ${result.status}`);
  }
}
