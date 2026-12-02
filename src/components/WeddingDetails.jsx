import { copy, dateText, wedding, safeHttps } from '../data/wedding';

export default function WeddingDetails() {
  const map = safeHttps(wedding.mapUrl);
  return <section className="event-details">
    <div className="event-paper">
      <p className="event-eyebrow">{copy.eventEyebrow}</p>
      <h2>{copy.eventHeading}</h2>
      <p className="event-couple"><span>{wedding.groom}</span><i>&</i><span>{wedding.bride}</span></p>
      <p className="event-time">{wedding.time}</p>
      <p className="event-date">{dateText.weekday} · {dateText.dashed}</p>
      <p className="event-lunar">Tức ngày {wedding.lunarDate} âm lịch</p>
      <div className="event-divider" />
      <h3>{wedding.venue}</h3>
      <p className="event-address">{wedding.address}</p>
      {map && <a className="event-map" href={map} target="_blank" rel="noopener noreferrer">Xem bản đồ</a>}
    </div>
  </section>;
}
