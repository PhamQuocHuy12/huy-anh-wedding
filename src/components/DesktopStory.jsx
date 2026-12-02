import { useId } from 'react';
import board from '../data/desktop-story-artwork.json';
import { asset } from '../data/assets';
import { desktopCasualPhotos } from '../data/casual-photos';
import { copy } from '../data/wedding';
import { CasualPhotoOpening, PortraitPhoto } from './StoryCollage';

export default function DesktopStory() {
  const id = useId();
  const ovalClip = `${id}-oval`;
  return <section className="desktop-story" aria-label="Ảnh kỷ niệm của chúng mình">
    <svg viewBox={`0 0 ${board.width} ${board.height}`} role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>Our {copy.storyTitle} — những khoảnh khắc của chúng mình</title>
      <defs><clipPath id={ovalClip}><ellipse cx="219.5" cy="306" rx="129.5" ry="186" /></clipPath></defs>
      {board.elements.map((element, index) => <g key={index} transform={element.transform} data-desktop-casual-photo={element.slot}>
        {element.kind === 'casual' && <CasualPhotoOpening photo={desktopCasualPhotos.find(photo => photo.asset === element.photoAsset)} index={element.slot - 1} />}
        {element.kind === 'portrait' && (element.asset === 'ovalPortraitFrame'
          ? <PortraitPhoto assetKey={element.photoAsset} x="90" y="120" width="259" height="372" clipPath={`url(#${ovalClip})`} />
          : <PortraitPhoto assetKey={element.photoAsset} x="51" y="46" width="222" height="383" />)}
        <image href={asset(element.asset)} width={element.width} height={element.height} />
      </g>)}
      <g fill="#4e542a" textAnchor="middle">
        <text x="488.23" y="86" fontFamily="CormorantGaramond,Georgia,serif" fontSize="36" fontWeight="700">OUR</text>
        <text x="501.46" y="137" fontFamily="GreatVibes,Georgia,serif" fontSize="68.65">{copy.storyTitle}</text>
      </g>
    </svg>
  </section>;
}
