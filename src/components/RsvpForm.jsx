import { useState } from 'react';
import { copy, wedding, safeHttps } from '../data/wedding';

export default function RsvpForm() {
  const [result, setResult] = useState('');
  const externalForm = safeHttps(wedding.rsvpUrl);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    if (!name) {
      const field = event.currentTarget.elements.namedItem('name');
      field.setCustomValidity('Vui lòng nhập tên của bạn.');
      field.reportValidity();
      return;
    }
    setResult(`Cảm ơn ${name}! Đây là bản xem trước; phản hồi của bạn chưa được gửi hoặc lưu trữ.`);
  }
  return <form className="rsvp-form" onSubmit={submit}>
    <h1>{copy.rsvpIntroduction}</h1>
    {externalForm ? <a className="live-rsvp" href={externalForm} target="_blank" rel="noopener noreferrer">RSVP</a> : <>
      <label htmlFor="guest-name">Tên của bạn*</label>
      <input id="guest-name" name="name" autoComplete="name" maxLength={100} required onInput={(event) => event.target.setCustomValidity('')} />
      <fieldset><legend>Bạn là bạn của</legend>
        <label className="choice"><input type="radio" name="side" value="bride" />Cô dâu</label>
        <label className="choice"><input type="radio" name="side" value="groom" />Chú rể</label>
      </fieldset>
      <fieldset><legend>Bạn sẽ đến chung vui cùng chúng mình chứ?*</legend>
        <label className="choice"><input type="radio" name="attendance" value="yes" required />Mình sẽ đến</label>
        <label className="choice"><input type="radio" name="attendance" value="no" />Rất tiếc, mình không thể đến chung vui</label>
      </fieldset>
      <label htmlFor="guest-count">Bạn sẽ đi tổng bao nhiêu người nữa nhỉ?*</label>
      <input id="guest-count" name="guests" type="number" min="0" max="20" inputMode="numeric" required />
      <label htmlFor="guest-message">Lời nhắn gửi</label>
      <textarea id="guest-message" name="message" rows="2" maxLength={1000} />
      <button className="submit" type="submit">RSVP</button>
      <p className="preview-notice">{copy.previewNotice}</p>
      <p className="rsvp-result" role="status" hidden={!result}>{result}</p>
    </>}
  </form>;
}

export function RsvpPage() {
  return <div className="page-shell"><div className="artboard">
    <h1 className="rsvp-mobile-heading">{copy.rsvpHeading}</h1>
    <div className="form-frame-mobile"><RsvpForm /></div>
  </div></div>;
}
