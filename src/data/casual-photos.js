// Replace casual-01.jpg through casual-04.jpg in public/assets/photos/.
// Position uses standard CSS object-position; imageRotation is in degrees.
// JPG EXIF orientation is handled by the browser; no extra rotation is needed.
// Zoom enlarges the photo inside the opening without changing the paper frame.
export const casualPhotos = [
  { asset: 'casualPhoto1', x: 12, y: 480, rotation: 5, imageRotation: 0, position: '50% 0%', zoom: 1.25 },
  { asset: 'casualPhoto2', x: 254, y: 480, rotation: -5, imageRotation: 0, position: '50% 58%', zoom: 1 },
  { asset: 'casualPhoto3', x: 12, y: 752, rotation: -5, imageRotation: 0, position: '50% 50%', zoom: 1 },
  { asset: 'casualPhoto4', x: 254, y: 752, rotation: 4, imageRotation: 0, position: '50% 100%', zoom: 1.25 },
];

// The fifth photo is only used in the desktop row.
export const desktopCasualPhotos = [
  ...casualPhotos,
  { asset: 'casualPhoto5', imageRotation: 0, position: '0% 50%', zoom: 1 },
];
