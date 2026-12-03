import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { desktopCasualPhotos } from '../src/data/casual-photos.js';
import { giftAccounts } from '../src/data/gifts.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'src/data/asset-manifest.json')));
const artwork = JSON.parse(readFileSync(join(root, 'src/data/artwork.json')));
const mobile = JSON.parse(readFileSync(join(root, 'src/data/mobile-artwork.json')));
const desktopStory = JSON.parse(readFileSync(join(root, 'src/data/desktop-story-artwork.json')));
const problems = [];
const registeredFiles = new Set(Object.values(manifest));
function checkAssetDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) checkAssetDirectory(file);
    else {
      const path = file.slice(join(root, 'public').length + 1).replaceAll('\\', '/');
      if (!registeredFiles.has(path) && !entry.name.endsWith('-license.txt')) problems.push(`Unregistered public asset: ${path}`);
    }
  }
}
checkAssetDirectory(join(root, 'public/assets'));
for (const account of giftAccounts) {
  if (typeof account.accountNumber !== 'string' || (account.accountNumber && !/^\d+$/.test(account.accountNumber))) problems.push(`Invalid gift account number for ${account.id}; use a digits-only string`);
  if (account.qrAsset && !manifest[account.qrAsset]) problems.push(`Unknown bank QR asset ${account.qrAsset}`);
  if (account.qrAsset && (!account.bankName || !account.accountNumber || !account.recipient)) problems.push(`Missing bank details for ${account.id}`);
}
for (const element of desktopStory.elements) {
  for (const key of [element.asset, element.photoAsset].filter(Boolean)) {
    if (!manifest[key]) problems.push(`Unknown desktop story asset ${key}`);
  }
  if (element.kind === 'casual' && !desktopCasualPhotos.some(photo => photo.asset === element.photoAsset)) problems.push(`Missing crop for desktop photo ${element.photoAsset}`);
}
for (const photo of desktopCasualPhotos) {
  if (!manifest[photo.asset]) problems.push(`Unknown casual photo asset ${photo.asset}`);
}
for (const [name, path] of Object.entries(manifest)) {
  if (!existsSync(resolve(root, 'public', path))) problems.push(`Missing asset ${name}: ${path}`);
  if (!/^[a-z0-9/.-]+$/.test(path)) problems.push(`Asset path should use lowercase descriptive names: ${path}`);
}
for (const board of [...Object.values(artwork), mobile]) {
  const ids = new Set();
  for (const node of [board.background, ...board.nodes].filter(Boolean)) {
    if (node.asset && !manifest[node.asset]) problems.push(`Unknown artwork asset ${node.asset}`);
    if (node.photoAsset && !manifest[node.photoAsset]) problems.push(`Unknown photo asset ${node.photoAsset}`);
    if (node.id && ids.has(node.id)) problems.push(`Duplicate artwork node ${node.id}`);
    ids.add(node.id);
    if (node.id && ['left', 'top', 'width', 'height'].some((key) => !Number.isFinite(node[key]))) problems.push(`Invalid artwork geometry: ${node.id}`);
  }
}
for (const id of ['music-control', 'ceremony-link', 'rsvp-link', 'gift-link', 'photo-one-link', 'photo-two-link', 'photo-three-link']) {
  if (!mobile.nodes.some((node) => node.id === id && node.kind === 'action')) problems.push(`Missing mobile action ${id}`);
}
for (const [name, board] of [['desktop', artwork.invitation], ['mobile', mobile]]) {
  if (!board.nodes.some(node => node.id === 'gift-link' && node.kind === 'action' && node.action === 'gifts')) problems.push(`Missing ${name} gift page link`);
}
for (const file of readdirSync(join(root, 'src/styles'))) {
  const text = readFileSync(join(root, 'src/styles', file), 'utf8');
  for (const match of text.matchAll(/url\(['"]?(\/assets\/[^)'"\s]+)['"]?\)/g)) {
    if (!existsSync(join(root, 'public', match[1]))) problems.push(`Missing CSS asset in ${file}: ${match[1]}`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Verified ${Object.keys(manifest).length} named assets, ${Object.keys(artwork).length} desktop artboards, and ${mobile.nodes.length} Page 3 mobile layers.`);
