// Shared by the desktop invitation, mobile invitation, and story portraits.
// Position selects the focus inside each frame without changing the JPG file.
export const weddingPhotoCrops = {
  weddingPhoto1: { position: '50% 12%' },
  weddingPhoto2: { position: '50% 30%' },
  weddingPhoto3: { position: '50% 42%' },
  weddingPhoto4: { position: '50% 50%' },
  weddingPhoto5: { position: '50% 50%' },
};

export function weddingPhotoStyle(key) {
  return { left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: weddingPhotoCrops[key]?.position || '50% 50%', transform: 'none' };
}
