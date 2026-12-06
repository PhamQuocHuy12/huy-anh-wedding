import { copy, dateText, brideDateText, wedding, safeHttps } from '../data/wedding';

export default function WeddingDetails() {
  const map = safeHttps(wedding.mapUrl);
  const brideLocation = wedding.brideLocation;
  const brideMap = safeHttps(brideLocation?.mapUrl);
  return <section className="event-details">
    <div className="event-paper">
      <p className="event-eyebrow">{copy.eventEyebrow}</p>
      <h2>{copy.eventHeading}</h2>
      <p className="event-couple"><span>{wedding.groom}</span><i>&</i><span>{wedding.bride}</span></p>
      <div className="event-divider" />
      <div className={`event-locations${brideLocation ? ' event-locations-pair' : ''}`}>
        <article className="event-location" aria-label="Thông tin tiệc cưới">
          <h3>Tiệc cưới</h3>
          <p className="event-time">{wedding.time}</p>
          <p className="event-date">{dateText.weekday} · {dateText.dashed}</p>
          <p className="event-lunar">Tức ngày {wedding.lunarDate} âm lịch</p>
          <div className="event-divider" />
          <p className="event-venue">{wedding.venue}</p>
          <p className="event-address">{wedding.address}</p>
          {map && <a className="event-map" href={map} target="_blank" rel="noopener noreferrer">Bản đồ tiệc cưới</a>}
        </article>
        {brideLocation && <article className="event-location event-location-bride" aria-label="Địa điểm nhà gái">
          <h3>Địa điểm nhà gái</h3>
          {brideLocation.time && <p className="event-time">{brideLocation.time}</p>}
          {brideDateText && <p className="event-date">{brideDateText.weekday} · {brideDateText.dotted}</p>}
          {(brideLocation.time || brideDateText) && <div className="event-divider" />}
          <p className="event-venue">{brideLocation.venue}</p>
          <p className="event-address">{brideLocation.address}</p>
          {brideMap && <a className="event-map" href={brideMap} target="_blank" rel="noopener noreferrer">Bản đồ nhà gái</a>}
        </article>}
      </div>
    </div>
  </section>;
}
