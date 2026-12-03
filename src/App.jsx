import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from './data/assets';
import { copy, wedding, dateText } from './data/wedding';
import { useHashRoute } from './hooks/useHashRoute';
import Artwork from './components/Artwork';
import MobileCollage from './components/MobileCollage';
import { MobileCover, MobileDetails } from './components/MobilePages';
import WeddingDetails from './components/WeddingDetails';
import DesktopStory from './components/DesktopStory';
import { RsvpPage } from './components/RsvpForm';
import GiftPage from './components/GiftPage';

function PhotoDialog({ selected, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
  }, [selected]);
  return <dialog ref={ref} id="photo-dialog" aria-label="Xem ảnh cưới" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <button type="button" id="photo-close" aria-label="Đóng ảnh" onClick={onClose}>×</button>
    {selected && <img id="photo-image" src={asset(selected)} alt={`Ảnh cưới ${wedding.groomShort} và ${wedding.brideShort}`} />}
  </dialog>;
}

export default function App() {
  const [route, navigate] = useHashRoute();
  const [playing, setPlaying] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [opening, setOpening] = useState(false);
  const [toast, setToast] = useState('');
  const audio = useRef(null);
  const openingTimer = useRef(null);

  useEffect(() => {
    document.title = `${wedding.groomShort} & ${wedding.brideShort} · ${dateText.dotted}`;
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', `${copy.coverNames} · ${wedding.time}, ${dateText.dashed} · ${wedding.venue}, ${wedding.address}`);
    return () => clearTimeout(openingTimer.current);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(`[data-route-view="${route}"]`)?.focus({ preventScroll: true });
    if (route === 'cover') audio.current.pause();
  }, [route]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const toggleMusic = useCallback(async () => {
    const player = audio.current;
    if (player.paused) {
      player.volume = 0.55;
      try { await player.play(); }
      catch { setToast('Chưa thể phát nhạc. Vui lòng thử lại.'); }
    } else player.pause();
  }, []);
  function openInvitation() {
    if (opening) return;
    setOpening(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    openingTimer.current = setTimeout(() => { navigate('invitation'); setOpening(false); }, reduced ? 0 : 950);
  }
  const controls = { navigate, playing, toggleMusic, openInvitation, showPhoto: setSelectedPhoto };
  const isCover = route === 'cover';
  return <>
    <a className="skip" href="#invitation">Đến thiệp mời</a>
    <main id="app">
      <section className={`view cover ${opening ? 'cover-opening' : ''}`} hidden={!isCover} data-route-view="cover" tabIndex={-1} aria-label="Mở thiệp cưới">
        <Artwork name="cover" controls={controls} /><MobileCover onOpen={openInvitation} />
      </section>
      <section className="view invitation" hidden={route !== 'invitation'} data-route-view="invitation" tabIndex={-1} aria-label={`Thiệp mời ${wedding.groomShort} và ${wedding.brideShort}`}>
        <Artwork name="invitation" controls={controls} /><MobileCollage controls={controls} />
      </section>
      <section className="view details" hidden={route !== 'details'} data-route-view="details" tabIndex={-1} aria-label="Câu chuyện và thông tin buổi lễ">
        <DesktopStory /><Artwork name="dresscode" controls={controls} /><Artwork name="countdown" controls={controls} /><WeddingDetails /><MobileDetails />
      </section>
      <section className="view rsvp" hidden={route !== 'rsvp'} data-route-view="rsvp" tabIndex={-1} aria-label="Xác nhận tham dự"><RsvpPage /></section>
      <section className="view gifts" hidden={route !== 'gifts'} data-route-view="gifts" tabIndex={-1} aria-label="Gửi quà mừng cưới"><GiftPage /></section>
    </main>
    <nav id="navigation" className="navigation" aria-label="Điều hướng thiệp" hidden={isCover}>
      {[['invitation', 'Thiệp mời'], ['details', 'Buổi lễ'], ['rsvp', 'Xác nhận'], ['gifts', 'Quà mừng'], ['cover', '×']].map(([name, label]) => <button key={name} type="button" aria-current={route === name ? 'page' : undefined} aria-label={name === 'cover' ? 'Gấp lại lá thư' : undefined} onClick={() => navigate(name)}>{label}</button>)}
    </nav>
    <button id="music" type="button" className="music" hidden={isCover} aria-label={playing ? 'Tạm dừng nhạc' : 'Phát nhạc'} aria-pressed={playing} onClick={toggleMusic}>♫</button>
    <audio ref={audio} src={asset(wedding.music)} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <PhotoDialog selected={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
    <div className="toast" role="status" hidden={!toast}>{toast}</div>
  </>;
}
