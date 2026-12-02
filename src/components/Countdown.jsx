import { useEffect, useState } from 'react';
import { wedding } from '../data/wedding';

export default function Countdown({ grid = false, style }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const target = new Date(`${wedding.date}T${wedding.time}:00${wedding.timezoneOffset}`).getTime();
  const seconds = Math.max(0, Math.floor((target - now) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map((value) => String(value).padStart(2, '0'));
  return grid ? (
    <div className="clock" aria-label="Đếm ngược đến ngày cưới">
      {values.map((value, index) => <span key={index}><b>{value}</b><small>{['ngày', 'giờ', 'phút', 'giây'][index]}</small></span>)}
    </div>
  ) : <div className="countdown" style={style}><span>{values.join(':')}</span><small>NGÀY · GIỜ · PHÚT · GIÂY</small></div>;
}
