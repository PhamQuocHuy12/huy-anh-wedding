import manifest from './asset-manifest.json';

export const assets = manifest;

/** Works at / and at /any-github-repository/. */
export function asset(key) {
  const path = assets[key];
  if (!path) throw new Error(`Unknown asset: ${key}`);
  const version = __ASSET_VERSIONS__[key];
  return `${import.meta.env.BASE_URL}${path}${version ? `?v=${version}` : ''}`;
}
