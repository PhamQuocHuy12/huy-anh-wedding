import { useId } from 'react';
import { asset } from '../data/assets';
import { casualPhotos } from '../data/casual-photos';
import { weddingPhotoStyle } from '../data/photo-crops';

// The frame has transparent margins outside the paper. Crop those margins
// and place the photo inside its actual opening, with a small underlap.
const opening = { x: 41.5, y: 54, width: 234, height: 238 };

export function CasualPhotoOpening({ photo, index }) {
  const quarterTurn = Math.abs(photo.imageRotation) % 180 === 90;
  const width = quarterTurn ? opening.height : opening.width;
  const height = quarterTurn ? opening.width : opening.height;
  return <foreignObject x={opening.x} y={opening.y} width={opening.width} height={opening.height}>
      <div xmlns="http://www.w3.org/1999/xhtml" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        <img src={asset(photo.asset)} alt={`Khoảnh khắc đời thường ${index + 1}`} draggable={false} style={{ position: 'absolute', left: (opening.width - width) / 2, top: (opening.height - height) / 2, width, height, maxWidth: 'none', objectFit: 'cover', objectPosition: photo.position, transformOrigin: photo.position, transform: `rotate(${photo.imageRotation}deg) scale(${photo.zoom || 1})` }} />
      </div>
    </foreignObject>;
}

function CasualPhoto({ photo, index }) {
  return <g data-casual-photo={index + 1} transform={`translate(${photo.x} ${photo.y}) rotate(${photo.rotation} 105 125)`}>
    <svg width="210" height="250" viewBox="20 31 274 326" overflow="hidden">
    <CasualPhotoOpening photo={photo} index={index} />
    <image href={asset('instantPhotoFrame')} width="324" height="396" />
    </svg>
  </g>;
}

export function PortraitPhoto({ assetKey, ...geometry }) {
  return <foreignObject {...geometry}>
    <div xmlns="http://www.w3.org/1999/xhtml" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <img src={asset(assetKey)} alt="" draggable={false} style={{ position: 'absolute', maxWidth: 'none', ...weddingPhotoStyle(assetKey) }} />
    </div>
  </foreignObject>;
}

// Keep the photographs as separate, full-resolution files instead of enlarging
// the old 100 × 170 screenshot of the whole collage.
export default function StoryCollage({ className = '', style }) {
  const id = useId();
  return <svg className={`story-collage ${className}`} style={style} viewBox="0 0 476 1020" role="img" aria-label="Những khoảnh khắc trong câu chuyện tình yêu">
    <defs><clipPath id={id}><ellipse cx="114.5" cy="163" rx="67.5" ry="99" /></clipPath></defs>
    <image href={asset('pinkLily')} x="327" y="55" width="145" height="205" transform="rotate(12 400 158)" />
    <g transform="translate(19 20) rotate(-12 97.5 146)">
      <PortraitPhoto assetKey="weddingPhoto2" x="31" y="28" width="135" height="233" />
      <image href={asset('lacePortraitFrame')} width="195" height="292" />
    </g>
    <image href={asset('blossomSpray')} x="145" y="15" width="110" height="110" transform="rotate(-10 200 70)" />
    <g transform="translate(223 169) rotate(8 115 153)">
      <PortraitPhoto assetKey="weddingPhoto4" x="47" y="64" width="135" height="198" clipPath={`url(#${id})`} />
      <image href={asset('ovalPortraitFrame')} width="230" height="307" />
    </g>
    <image href={asset('bunnyHeartSticker')} x="4" y="235" width="82" height="84" transform="rotate(-12 45 277)" />
    {casualPhotos.map((photo, index) => <CasualPhoto key={photo.asset} photo={photo} index={index} />)}
  </svg>;
}
