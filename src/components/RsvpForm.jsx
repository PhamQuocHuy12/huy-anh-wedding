import { useEffect, useRef, useState } from 'react';
import { copy, wedding, safeHttps } from '../data/wedding';
import { newRsvpId, rsvpEndpoint, sendRsvp } from '../services/rsvp';

export default function RsvpForm({ draft = {} }) {
  const [result, setResult] = useState(draft.result || '');
  const [state, setState] = useState(draft.state || 'idle');
  const values = draft.values || {};
  const endpoint = rsvpEndpoint(wedding.rsvpScriptUrl);
  const externalForm = !endpoint && safeHttps(wedding.rsvpUrl);
  const attempt = useRef(null);
  const request = useRef(draft.request || null);
  useEffect(() => () => attempt.current?.abort(), []);
  useEffect(() => {
    draft.state = state === 'sending' ? 'idle' : state;
    draft.result = state === 'sending' ? '' : result;
  }, [draft, result, state]);
  async function submit(event) {
    event.preventDefault();
    if (attempt.current || state === 'success') return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    if (!name) {
      const field = event.currentTarget.elements.namedItem('name');
      field.setCustomValidity('Vui lòng nhập tên của bạn.');
      field.reportValidity();
      return;
    }
    if (!endpoint) {
      setState('error');
      setResult('Biểu mẫu đang được kết nối. Phản hồi của bạn chưa được gửi hoặc lưu.');
      return;
    }
    const payload = { name, side: String(data.get('side') || ''), attendance: String(data.get('attendance') || ''), guests: String(data.get('guests') || ''), message: String(data.get('message') || '').trim(), website: String(data.get('website') || '') };
    const key = JSON.stringify(payload);
    if (request.current?.key !== key) request.current = { key, id: newRsvpId() };
    draft.request = request.current;
    const controller = new AbortController();
    attempt.current = controller;
    setState('sending'); setResult('Đang gửi xác nhận của bạn…');
    try {
      await sendRsvp(endpoint, payload, request.current.id, { signal: controller.signal });
      setState('success');
      setResult(`Cảm ơn ${name}! Chúng mình đã nhận được xác nhận của bạn. 🤍`);
    } catch (error) {
      if (error.name !== 'AbortError') { setState('error'); setResult(error.message); }
    } finally { if (attempt.current === controller) attempt.current = null; }
  }
  function edited(event) {
    draft.values = Object.fromEntries(new FormData(event.currentTarget));
    if (state !== 'sending') { setState('idle'); setResult(''); }
  }
  return <form className="rsvp-form" onSubmit={submit} onChange={edited} aria-busy={state === 'sending'}>
    <h1>{copy.rsvpIntroduction}</h1>
    {externalForm ? <a className="live-rsvp" href={externalForm} target="_blank" rel="noopener noreferrer">Xác nhận tham dự</a> : <>
      <fieldset className="rsvp-fields" disabled={state === 'sending'}>
      <label htmlFor="guest-name">Tên của bạn*</label>
      <input id="guest-name" name="name" defaultValue={values.name || ''} autoComplete="name" maxLength={100} required onInput={(event) => event.target.setCustomValidity('')} />
      <fieldset><legend>Bạn là bạn của</legend>
        <label className="choice"><input type="radio" name="side" value="bride" defaultChecked={values.side === 'bride'} />Cô dâu</label>
        <label className="choice"><input type="radio" name="side" value="groom" defaultChecked={values.side === 'groom'} />Chú rể</label>
      </fieldset>
      <fieldset><legend>Bạn sẽ đến chung vui cùng chúng mình chứ?*</legend>
        <label className="choice"><input type="radio" name="attendance" value="yes" defaultChecked={values.attendance === 'yes'} required />Mình sẽ đến</label>
        <label className="choice"><input type="radio" name="attendance" value="no" defaultChecked={values.attendance === 'no'} />Rất tiếc, mình không thể đến chung vui</label>
      </fieldset>
      <label htmlFor="guest-count">Bạn sẽ đi tổng bao nhiêu người nữa nhỉ?*</label>
      <input id="guest-count" name="guests" defaultValue={values.guests || ''} type="number" min="0" max="20" inputMode="numeric" required />
      <label htmlFor="guest-message">Lời nhắn gửi</label>
      <textarea id="guest-message" name="message" defaultValue={values.message || ''} rows="2" maxLength={1000} />
      <div hidden aria-hidden="true"><label htmlFor="guest-website">Website</label><input id="guest-website" name="website" defaultValue={values.website || ''} type="text" autoComplete="off" tabIndex={-1} /></div>
      </fieldset>
      <button className="submit" type="submit" disabled={state === 'sending' || state === 'success'}>{state === 'sending' ? 'Đang gửi…' : state === 'success' ? 'Đã xác nhận' : 'Xác nhận tham dự'}</button>
      {!endpoint && <p className="preview-notice">{copy.previewNotice}</p>}
      <p className="rsvp-result" role={state === 'error' ? 'alert' : 'status'} hidden={!result}>{result}</p>
    </>}
  </form>;
}

export function RsvpPage({ draft }) {
  return <div className="page-shell"><div className="artboard">
    <h1 className="rsvp-mobile-heading">{copy.rsvpHeading}</h1>
    <div className="form-frame-mobile"><RsvpForm draft={draft} /></div>
  </div></div>;
}
