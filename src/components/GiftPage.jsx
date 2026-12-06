import { useState } from 'react';
import { asset } from '../data/assets';
import { giftAccounts } from '../data/gifts';
import { copy, dateText } from '../data/wedding';

function Heart({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20.3 4.8a5.5 5.5 0 0 0-7.8 0L12 5.3l-.5-.5a5.5 5.5 0 0 0-7.8 7.8L12 21l8.3-8.4a5.5 5.5 0 0 0 0-7.8Z" /></svg>;
}

export default function GiftPage() {
  const [selected, setSelected] = useState(giftAccounts[0].id);
  const [status, setStatus] = useState(null);
  const account = giftAccounts.find(item => item.id === selected);
  async function copyAccount() {
    if (!account.accountNumber) return;
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setStatus({ id: account.id, text: 'Đã sao chép số tài khoản.' });
    } catch {
      setStatus({ id: account.id, text: 'Chưa thể sao chép. Bạn có thể nhấn giữ số tài khoản để sao chép nhé.' });
    }
  }
  return <div className="gift-page">
    <header className="gift-header">
      <p className="gift-overline">{copy.coverNames} · {dateText.dotted}</p>
      <h1>Gửi yêu thương từ xa</h1>
    </header>
    <article className="gift-paper" aria-label="Gửi quà mừng cưới">
      <img className="gift-flower" src={asset('giftCherryBlossoms')} alt="" />
      <img className="gift-butterfly" src={asset('giftPinkButterfly')} alt="" />
      <p className="gift-intro">Nếu không thể đến chung vui, bạn có thể gửi quà mừng đến chúng mình. Tình cảm của bạn là món quà quý nhất.</p>
      <h2 className="gift-recipient-heading">Bạn là bạn của</h2>
      <div className="gift-recipients" role="group" aria-label="Chọn người nhận quà">
        {giftAccounts.map(item => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => { setSelected(item.id); setStatus(null); }}>{item.label}</button>)}
      </div>
      <div className="gift-content">
        <figure className="gift-qr-group">
          <div className="gift-qr-card">
            {account.qrAsset ? <img className="gift-qr-image" src={asset(account.qrAsset)} alt={`Mã QR nhận quà mừng của ${account.recipient}`} /> : <div className="gift-qr-placeholder"><Heart /><p>Mã QR sẽ sớm<br />được cập nhật</p></div>}
          </div>
          {account.qrAsset && <a className="gift-qr-download" href={asset(account.qrAsset)} download={`${account.id}-${account.bankName}-qr.png`}>Lưu mã QR</a>}
          <figcaption>Gửi một món quà, trao một lời chúc ♡</figcaption>
        </figure>
        <div className="gift-bank-details" aria-live="polite">
          <p className="gift-recipient-label">GỬI ĐẾN</p>
          <h3>{account.recipient.toLocaleUpperCase('vi-VN')}</h3>
          {account.bankName && <p className="gift-bank-name">Ngân hàng: {account.bankName}</p>}
          {account.accountNumber ? <p className="gift-account-number">{account.accountNumber}</p> : <p className="gift-pending">Thông tin nhận quà sẽ sớm được cập nhật.</p>}
          <button className="gift-copy" type="button" disabled={!account.accountNumber} onClick={copyAccount}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>
            Sao chép số tài khoản
          </button>
          <p className="gift-copy-status" role="status">{status?.id === account.id ? status.text : ''}</p>
        </div>
      </div>
      <div className="gift-divider"><Heart /></div>
      <p className="gift-thanks">Sự hiện diện và tình cảm của bạn<br />là món quà quý nhất.</p>
      <img className="gift-bunnies" src={asset('weddingBunniesLineArt')} loading="lazy" decoding="async" alt="" />
    </article>
    <p className="gift-footnote">HUY &amp; ÁNH · CẢM ƠN BẠN VÌ ĐÃ YÊU THƯƠNG</p>
  </div>;
}
