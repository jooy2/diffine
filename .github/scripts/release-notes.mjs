/**
 * Writes the notes of a GitHub release out of the changelog of its package.
 *
 *   node .github/scripts/release-notes.mjs react-v1.1.0
 *
 * The changelog is where a change is written down, so a release repeats that
 * version's section rather than being described a second time by hand.
 *
 * It is also the check that a tag was pushed at the right commit. A version
 * number is used up once it is published, on npm and on pub.dev alike, so the
 * publishing workflows wait for this, and it fails when the tag, the version in
 * the manifest and the dated heading in the changelog do not all agree.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** What a tag's first half stands for. Keep in step with `publish-*.yml`. */
const packages = {
  react: {
    manifest: 'package.json',
    versionOf: (manifest) => JSON.parse(manifest).version,
    registry: 'npm',
    page: 'https://www.npmjs.com/package/diffine-react/v/'
  },
  flutter: {
    manifest: 'pubspec.yaml',
    versionOf: (manifest) => /^version:\s*(\S+)/m.exec(manifest)?.[1],
    registry: 'pub.dev',
    page: 'https://pub.dev/packages/diffine/versions/'
  }
};

const tag = process.argv[2] ?? '';
const [, name, version] = /^(react|flutter)-v(\d+\.\d+\.\d+)$/.exec(tag) ?? [];

if (!name) {
  throw new Error(`"${tag}" is not a release tag, such as react-v1.1.0 or flutter-v1.1.0`);
}

const { manifest, versionOf, registry, page } = packages[name];
const folder = `packages/${name}`;
const read = (file) => readFileSync(resolve(repoRoot, folder, file), 'utf8');
const declared = versionOf(read(manifest));

if (declared !== version) {
  throw new Error(`${tag} was pushed, but ${folder}/${manifest} is at ${declared}`);
}

// Each release is a second-level heading, and the text between two of them is
// everything said about the first.
const sections = read('CHANGELOG.md').split(/^## /m).slice(1);
const section = sections.find((text) => text.startsWith(`v${version} (`));

if (!section) {
  throw new Error(`${folder}/CHANGELOG.md has no section for v${version}`);
}

const [heading, ...lines] = section.split('\n');
const body = lines.join('\n').trim();

if (!/ \(\d{4}-\d{2}-\d{2}\)$/.test(heading)) {
  throw new Error(`"${heading}" in ${folder}/CHANGELOG.md has no release date`);
}

if (!body) {
  throw new Error(`"${heading}" in ${folder}/CHANGELOG.md says nothing about the release`);
}

const changelog = `https://github.com/jooy2/diffine/blob/${tag}/${folder}/CHANGELOG.md`;

process.stdout.write(
  `${body}\n\n---\n\n[v${version} on ${registry}](${page}${version}) | [Every release](${changelog})\n`
);
