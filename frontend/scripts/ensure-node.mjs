/**
 * Vite 8 requires: ^20.19.0 || >=22.12.0 (see vite/package.json engines).
 * Fails fast with a clear message instead of CustomEvent / cryptic errors on Node 18.
 */
function nodeVersionSupported() {
  const parts = process.versions.node.split('.').map((x) => parseInt(x, 10));
  const major = parts[0] ?? 0;
  const minor = parts[1] ?? 0;
  const patch = parts[2] ?? 0;

  if (major > 22) return true;
  if (major === 22) return minor > 12 || (minor === 12 && patch >= 0);
  if (major === 20) return minor > 19 || (minor === 19 && patch >= 0);
  return false;
}

if (!nodeVersionSupported()) {
  console.error(
    `\nThis frontend requires Node.js ^20.19.0 or >=22.12.0 (Vite 8). You have ${process.version}.\n` +
      'Fix: cd frontend && nvm install && nvm use   (see .nvmrc)\n' +
      'Or install Node 20 LTS from https://nodejs.org/\n'
  );
  process.exit(1);
}
