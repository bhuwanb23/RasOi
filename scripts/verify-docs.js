const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const publicDocs = [
  path.join(root, 'README.md'),
  path.join(root, 'RasOi', 'README.md'),
  path.join(root, 'RasOi', 'docs', 'release-evidence.md'),
];

const forbiddenClaims = [
  'no APK built yet',
  'Phases D+ not started',
  'runtime never executed',
  'README currently says "none yet"',
  '8 tables',
];

const missingRequired = [
  ['README.md', '145.3 MB'],
  ['README.md', 'brag-output/brag.mp4'],
  ['RasOi/README.md', 'release-evidence.md'],
];

const failures = [];

for (const file of publicDocs) {
  const text = fs.readFileSync(file, 'utf8');
  for (const phrase of forbiddenClaims) {
    if (text.toLowerCase().includes(phrase.toLowerCase())) {
      failures.push(`${path.relative(root, file)} contains stale claim: ${phrase}`);
    }
  }
}

for (const [relativeFile, phrase] of missingRequired) {
  const text = fs.readFileSync(path.join(root, relativeFile), 'utf8');
  if (!text.includes(phrase)) {
    failures.push(`${relativeFile} is missing required release reference: ${phrase}`);
  }
}

if (failures.length > 0) {
  console.error('Documentation verification failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Documentation verification passed for ${publicDocs.length} public documents.`);

