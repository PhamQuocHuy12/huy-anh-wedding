import { useId } from 'react';
import artwork from '../data/artwork.json';
import { asset } from '../data/assets';
import { copy, wedding, photoForNode } from '../data/wedding';
import { weddingPhotoStyle } from '../data/photo-crops';
import { useElementWidth } from '../hooks/useElementWidth';
import Countdown from './Countdown';
import StoryCollage from './StoryCollage';

export const nodePosition = (node) => ({
  left: node.left, top: node.top, width: node.width, height: node.height,
  opacity: node.opacity ?? 1, transform: `rotate(${node.rotation || 0}deg)`,
});

function CroppedImage({ node, className = '', background = false }) {
  const crop = node.crop || { left: 0, top: 0, width: node.width, height: node.height };
  const imageKey = node.id?.includes('wax-seal') ? wedding.waxSeal : photoForNode(node);
  return (
    <div className={`media-crop ${background ? 'background-image' : 'node'} ${className}`} data-source-id={node.id} style={{ ...nodePosition(node), ...(background ? { inset: 0 } : {}), ...(node.shape === 'ellipse' ? { borderRadius: '50%' } : {}), ...(node.shape === 'diamond' ? { clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)' } : {}) }}>
      <img src={asset(imageKey)} alt="" draggable={false} style={node.photo ? weddingPhotoStyle(imageKey) : { left: crop.left, top: crop.top, width: crop.width, height: crop.height, objectFit: node.objectFit || 'fill', transform: `rotate(${crop.rotation || 0}deg) scale(${node.flipX ? -1 : 1},${node.flipY ? -1 : 1})` }} />
    </div>
  );
}

export function TextNode({ node, extraClass = '' }) {
  const regions = node.contentKey ? [{ ...node.regions[0], text: copy[node.contentKey] }] : node.regions;
  return <div className={`node text-node ${extraClass}`} data-source-id={node.id} style={nodePosition(node)}>
    <div className="text-content" style={{ textAlign: node.align, letterSpacing: `${node.letterSpacing || 0}em`, lineHeight: node.lineHeight }}>
      {regions.map((region, index) => <span key={index} style={{ fontFamily: `${region.fontFamily},Georgia,serif`, fontSize: region.fontSize, fontWeight: region.fontWeight, fontStyle: region.fontStyle, color: region.color, textDecoration: region.textDecoration }}>{region.text}</span>)}
    </div>
  </div>;
}

function RecordLabel({ node }) {
  const id = useId();
  return <div className="node record-label" data-source-id={node.id} style={nodePosition(node)}>
    <svg viewBox="0 0 338 338" aria-hidden="true"><defs><path id={id} d="M 95,264 A 120,120 0 1,1 289,169" /></defs><text fill="white" fontFamily="CormorantGaramond,Georgia,serif" fontSize="32" letterSpacing="4"><textPath href={`#${id}`} startOffset="3%">CLICK TO LISTEN</textPath></text></svg>
  </div>;
}

export function ArtworkNode({ node, controls }) {
  if (node.kind === 'text') return <TextNode node={node} />;
  if (node.kind === 'recordLabel') return <RecordLabel node={node} />;
  if (node.kind === 'clock') return <Countdown style={nodePosition(node)} />;
  if (node.kind === 'standaloneImage') return <StoryCollage className="node" style={nodePosition(node)} />;
  if (node.kind === 'musicButton') return <button type="button" className="node hotspot record-play" style={nodePosition(node)} data-source-id={node.id} aria-label={controls.playing ? 'Tạm dừng nhạc' : 'Phát nhạc'} onClick={controls.toggleMusic}>{controls.playing ? 'Ⅱ' : '▶'}</button>;
  if (node.kind === 'action') {
    const isMusic = node.action === 'music';
    const onClick = node.action === 'photo' ? () => controls.showPhoto(photoForNode(node)) : isMusic ? controls.toggleMusic : node.action === 'open' ? controls.openInvitation : () => controls.navigate(node.action);
    return <button type="button" className="node hotspot" data-source-id={node.id} data-invitation-action={isMusic ? 'music' : undefined} data-invitation-photo={node.action === 'photo' ? photoForNode(node) : undefined} data-invitation-route={['details','rsvp'].includes(node.action) ? node.action : undefined} style={nodePosition(node)} aria-label={isMusic ? (controls.playing ? 'Tạm dừng nhạc' : 'Phát nhạc') : node.label} aria-pressed={isMusic ? controls.playing : undefined} onClick={onClick} />;
  }
  const className = node.id === 'cover-envelope' ? 'cover-envelope' : node.id === 'cover-wax-seal' ? 'cover-seal' : node.id === 'vinyl-disc' ? `vinyl-disc ${controls.playing ? 'playing-disc' : ''}` : '';
  return <CroppedImage node={node} className={className} />;
}

export default function Artwork({ name, controls }) {
  const board = artwork[name];
  const [ref, width] = useElementWidth();
  return <div className="page-shell" ref={ref} style={{ height: width * board.height / board.width }}>
    <div className="artboard" style={{ height: board.height, backgroundColor: board.backgroundColor, '--scale': width / board.width }}>
      {board.background && <CroppedImage background node={{ ...board.background, width: board.width, height: board.height, left: 0, top: 0 }} />}
      {board.nodes.map((node) => <ArtworkNode key={node.id} node={node} controls={controls} />)}
    </div>
  </div>;
}
