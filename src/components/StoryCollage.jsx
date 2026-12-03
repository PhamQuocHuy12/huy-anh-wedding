import { useEffect, useId, useState } from 'react';
import { asset } from '../data/assets';
import { casualPhotos } from '../data/casual-photos';
import { weddingPhotoCrops } from '../data/photo-crops';

// The frame has transparent margins outside the paper. Crop those margins
// and place the photo inside its actual opening, with a small underlap.
const opening = { x: 41.5, y: 54, width: 234, height: 238 };

function FramedPhoto({ assetKey, x, y, width, height, position = '50% 50%', rotation = 0, zoom = 1, clipPath, label }) {
  const href = asset(assetKey);
  const [image, setImage] = useState(null);

  // SVG images keep the crop in the frame's coordinate system in Safari.
  // Read the intrinsic ratio so replacement JPGs can have any dimensions.
  useEffect(() => {
    const source = new Image();
    source.onload = () => setImage({ href, ratio: source.naturalWidth / source.naturalHeight });
    source.src = href;
    return () => { source.onload = null; };
  }, [href]);

  if (image?.href !== href) return null;

  const quarterTurn = Math.abs(rotation) % 180 === 90;
  const cropWidth = quarterTurn ? height : width;
  const cropHeight = quarterTurn ? width : height;
  const [focusX, focusY] = position.trim().split(/\s+/).map(value => parseFloat(value) / 100);
  const imageWidth = Math.max(cropWidth, cropHeight * image.ratio);
  const imageHeight = Math.max(cropHeight, cropWidth / image.ratio);
  const originX = cropWidth * focusX;
  const originY = cropHeight * focusY;
  const pivotX = (width - cropWidth) / 2 + originX;
  const pivotY = (height - cropHeight) / 2 + originY;

  return <g clipPath={clipPath}>
    <svg x={x} y={y} width={width} height={height} overflow="hidden">
      <g transform={`translate(${pivotX} ${pivotY}) rotate(${rotation}) scale(${zoom}) translate(${-originX} ${-originY})`}>
        <svg width={cropWidth} height={cropHeight} overflow="hidden">
          <image href={href} aria-label={label} x={(cropWidth - imageWidth) * focusX} y={(cropHeight - imageHeight) * focusY} width={imageWidth} height={imageHeight} />
        </svg>
      </g>
    </svg>
  </g>;
}

export function CasualPhotoOpening({ photo, index }) {
  return <FramedPhoto
    {...opening}
    assetKey={photo.asset}
    position={photo.position}
    rotation={photo.imageRotation}
    zoom={photo.zoom || 1}
    label={`Khoảnh khắc đời thường ${index + 1}`}
  />;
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
  return <FramedPhoto {...geometry} assetKey={assetKey} position={weddingPhotoCrops[assetKey]?.position} />;
}

// Keep the photographs as separate, full-resolution files instead of enlarging
// the old 100 × 170 screenshot of the whole collage.
export default function StoryCollage({ className = '', style }) {
  const id = useId();
  return <svg className={`story-collage ${className}`} style={style} viewBox="0 0 476 1020" role="img" aria-label="Những khoảnh khắc trong câu chuyện tình yêu">
    <defs><clipPath id={id}><ellipse cx="114.5" cy="163" rx="67.5" ry="99" /></clipPath></defs>
    <image href={asset('pinkLily')} x="327" y="55" width="145" height="205" transform="rotate(12 400 158)" />
    <g transform="translate(19 20) rotate(-12 97.5 146)">
      <PortraitPhoto assetKey="weddingPhoto2" x={31} y={28} width={135} height={233} />
      <image href={asset('lacePortraitFrame')} width="195" height="292" />
    </g>
    <image href={asset('blossomSpray')} x="145" y="15" width="110" height="110" transform="rotate(-10 200 70)" />
    <g transform="translate(223 169) rotate(8 115 153)">
      <PortraitPhoto assetKey="weddingPhoto6" x={47} y={64} width={135} height={198} clipPath={`url(#${id})`} />
      <image href={asset('ovalPortraitFrame')} width="230" height="307" />
    </g>
    <image href={asset('bunnyHeartSticker')} x="4" y="235" width="82" height="84" transform="rotate(-12 45 277)" />
    {casualPhotos.map((photo, index) => <CasualPhoto key={photo.asset} photo={photo} index={index} />)}
  </svg>;
}
