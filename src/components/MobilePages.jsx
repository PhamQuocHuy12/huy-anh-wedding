import { asset } from '../data/assets';
import { copy, wedding } from '../data/wedding';
import WeddingDetails from './WeddingDetails';
import Countdown from './Countdown';
import StoryCollage from './StoryCollage';
import DeferredContent from './DeferredContent';

export function MobileCover({ onOpen }) {
  return <div className="mobile-cover">
    <p className="intro">{copy.coverIntro}</p>
    <h1>{wedding.groomShort}<span>& {wedding.brideShort}</span></h1>
    <p className="mobile-cover-date">{copy.coverDate}</p>
    <button className="mobile-envelope" type="button" aria-label="Mở lá thư" onClick={onOpen}>
      <img className="envelope-img" src={asset('mobileOliveEnvelope')} alt="Phong thư màu xanh olive" />
      <img className="seal-img" src={asset(wedding.waxSeal)} alt="Dấu sáp H/A" />
    </button>
    <button type="button" className="mobile-open" onClick={onOpen}>CLICK TO OPEN</button>
    <img className="mobile-lilies" src={asset('burgundyCallaLily')} alt="" />
    <img className="mobile-lilies mobile-lilies-second" src={asset('burgundyCallaLily')} alt="" />
  </div>;
}

export function MobileDetails() {
  return <div className="mobile-details">
    <WeddingDetails />
    <section className="mobile-story">
      <p className="our">OUR</p><h1>{copy.storyTitle}</h1>
      <DeferredContent className="collage-small"><StoryCollage style={{ width: '100%', height: 'auto', display: 'block' }} /></DeferredContent>
    </section>
    <section className="mobile-dress">
      <img src={asset('happilyEverAfterBunnies')} loading="lazy" decoding="async" alt="Happily Ever After" />
      <h2>{copy.ceremonyDescriptionTitle}</h2><p>{copy.ceremonyDescription}</p>
      <h2>{copy.dresscodeTitle}</h2><p>{copy.dresscodeBody}</p>
    </section>
    <section className="mobile-countdown"><p style={{ whiteSpace: 'pre-line' }}>{copy.countdownNote}</p><Countdown grid /></section>
  </div>;
}
