import board from '../data/mobile-artwork.json';
import { asset } from '../data/assets';
import { useElementWidth } from '../hooks/useElementWidth';
import { ArtworkNode } from './Artwork';

export default function MobileCollage({ controls }) {
  const [ref, width] = useElementWidth();
  const viewport = board.viewport;
  const scale = width / viewport.width;
  const crop = board.background.crop;
  return <div ref={ref} className="mobile-invitation" data-canva-page="3" style={{ height: viewport.height * scale }}>
    <div className="mobile-invitation-art" style={{ width: board.source.width, height: board.source.height, transform: `scale(${scale}) translate(${-viewport.left}px, ${-viewport.top}px)` }}>
      <img className="mobile-invitation-background" src={asset(board.background.asset)} alt="" draggable={false} style={{ left: crop.left, top: crop.top, width: crop.width, height: crop.height }} />
      {board.nodes.map((node) => <ArtworkNode key={node.id} node={node} controls={controls} />)}
    </div>
  </div>;
}
